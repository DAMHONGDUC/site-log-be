import type pg from 'pg';
import type { Member, Reach, AccessService } from '../team/index.js';
import type { Repositories } from '../../data/repositories.js';
import type { CursorMarks } from './repositories/sync-state-repository.js';
import { rowToJson } from './case.js';
import { syncTables, type SyncTable } from './tables.js';
import { SYNC_SCOPE } from '../../constants/data/sync.js';
import { REACH_ALL } from '../../constants/domain/team.js';

export type PullResult =
  | { resyncRequired: true }
  | {
      resyncRequired: false;
      changes: Record<string, Record<string, unknown>[]>;
      nextRev: number;
      hasMore: boolean;
      // The rev this device's sync started from: sent back on every later pull.
      baseRev: number;
    };

interface ChangedRow {
  table: string;
  rev: number;
  row: Record<string, unknown>;
}

// The rows of one table this member may see, after `since`.
function scopedQuery(
  table: SyncTable,
  member: Member,
  reach: Reach,
  since: number,
  limit: number,
): { sql: string; values: unknown[] } {
  const base = `select * from ${table.name} where rev > $1`;
  const order = 'order by rev limit $2';

  if (table.scope === SYNC_SCOPE.personal) {
    return { sql: `${base} and uid = $3 ${order}`, values: [since, limit + 1, member.uid] };
  }
  if (table.scope === SYNC_SCOPE.company || reach === REACH_ALL) {
    return { sql: `${base} ${order}`, values: [since, limit + 1] };
  }
  if (table.scope === SYNC_SCOPE.projects) {
    return { sql: `${base} and id = any($3) ${order}`, values: [since, limit + 1, reach] };
  }
  const optional = table.projectOptional ? 'project_id is null or ' : '';

  return {
    sql: `${base} and (${optional}project_id = any($3)) ${order}`,
    values: [since, limit + 1, reach],
  };
}

// A pull from 0 is always fine. A later one must restart when its sync began (baseRev) before
// this member's access changed, or before a purge removed tombstones its cursor had not reached.
// Judged per device and never cleared, so every device of the member restarts, once each.
export function needsResync(
  member: Member,
  marks: CursorMarks,
  since: number,
  baseRev: number | undefined,
): boolean {
  if (since === 0) {
    return false;
  }
  if (baseRev === undefined || baseRev < member.accessChangedRev) {
    return true;
  }

  return since < marks.purgedThroughRev && baseRev < marks.purgeMarkerRev;
}

// Everything this member may see that changed after `since`, oldest first, at most `limit` rows.
// Tombstones (deleted_at set) are included so other devices delete them too.
export async function pullChanges(
  pool: pg.Pool,
  repos: Repositories,
  access: AccessService,
  member: Member,
  since: number,
  limit: number,
  baseRev: number | undefined,
): Promise<PullResult> {
  const marks = await repos.syncState.cursorMarks();

  if (needsResync(member, marks, since, baseRev)) {
    return { resyncRequired: true };
  }
  // Read before the scan: a row committed meanwhile has a higher rev and comes in a later page.
  const startedFrom = since === 0 ? marks.lastRev : baseRev!;

  const reach = await access.reach(member);
  // Revs are unique company-wide, so the first `limit` rows across all tables are found by
  // taking limit + 1 from each table and merging.
  const found: ChangedRow[] = [];

  for (const table of syncTables) {
    const query = scopedQuery(table, member, reach, since, limit);
    const result = await pool.query(query.sql, query.values);

    for (const row of result.rows) {
      found.push({ table: table.name, rev: Number(row.rev), row });
    }
  }
  found.sort((a, b) => a.rev - b.rev);

  const page = found.slice(0, limit);
  const hasMore = found.length > limit;

  const changes: Record<string, Record<string, unknown>[]> = {};
  let nextRev = since;

  for (const item of page) {
    if (changes[item.table] === undefined) {
      changes[item.table] = [];
    }
    changes[item.table]!.push(rowToJson(item.row));
    nextRev = item.rev;
  }

  return { resyncRequired: false, changes, nextRev, hasMore, baseRev: startedFrom };
}
