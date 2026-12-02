-- Resync decided by the cursor's starting point (baseRev), not by a flag cleared on first pull.
-- A per-member flag missed every device but the first, and was lost when the response was;
-- the purge check made a device paging from 0 restart forever once its cursor was below the purge.

-- The rev given out when this member's access last changed (role, projects, joined again).
-- A device whose sync started before it (baseRev < access_changed_rev) must resync.
alter table members add column access_changed_rev bigint not null default 0;
alter table members drop column resync_required;

-- The rev given out by the last purge that removed tombstones. A device whose sync started
-- before it, with a cursor below purged_through_rev, missed those deletes and must resync.
alter table sync_counter add column purge_marker_rev bigint not null default 0;
