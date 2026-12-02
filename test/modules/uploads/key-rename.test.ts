import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Database } from '../../../src/data/database.js';
import {
  closeTestContext,
  createTestContext,
  ids,
  resetDatabase,
  sha,
  type TestContext,
} from '../../helpers/helpers.js';
import { captureMutation, pullAs, pushAs, seedProject } from '../../helpers/sync-helpers.js';

const OLD_KEY = `alice/${ids.project}/${ids.session}/${ids.capture}.jpg`;
const NEW_KEY = `projects/${ids.project}/${ids.session}/${ids.capture}.jpg`;
const NO_UPLOAD = '99999999-9999-4999-8999-999999999999';

describe('renameKey (move-keys, F19)', () => {
  let context: TestContext;

  beforeAll(async () => {
    context = await createTestContext();
  });
  afterAll(async () => {
    await closeTestContext(context);
  });
  beforeEach(async () => {
    await resetDatabase(context.pool);
    await seedProject(context);
  });

  it('gives each renamed row a new rev, so a device already in sync pulls the new key', async () => {
    await pushAs(context, 'alice', [captureMutation('2026-11-01T08:05:00.000Z', sha)]);
    await context.pool.query('update captures set remote_key = $1', [OLD_KEY]);
    const synced = await pullAs(context, 'alice', 0);
    const db = new Database(context.pool);

    const touched = await db.transaction(async (repos) => {
      await repos.syncState.lockCounter();

      return repos.uploads.renameKey(NO_UPLOAD, OLD_KEY, NEW_KEY, () => repos.syncState.nextRev());
    });
    const pulled = await pullAs(context, 'alice', synced.nextRev, 500, synced.baseRev);

    expect(touched).toBe(1);
    expect(pulled.changes.captures).toHaveLength(1);
    expect(pulled.changes.captures[0].remoteKey).toBe(NEW_KEY);
  });
});
