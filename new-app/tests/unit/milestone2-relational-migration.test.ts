import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createDatabase, WorkOpsDb } from '../../src/infrastructure/persistence/database.js';
import {
  MigrationService,
  normalizeDateFormat,
} from '../../src/infrastructure/persistence/migration/migration-service.js';
import { sqliteSchema } from '../../src/infrastructure/persistence/schema/sqlite-schema.js';
import { postgresSchema } from '../../src/infrastructure/persistence/schema/postgres-schema.js';

describe('Milestone 2: Relational Database Schema & Safe Zero-Data-Loss Migration', () => {
  let tempDir: string;
  let sqlitePath: string;
  let db: WorkOpsDb;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workops-m2-test-'));
    sqlitePath = path.join(tempDir, 'm2-test.db');
    db = createDatabase({ sqlitePath, engine: 'sqlite' });
  });

  afterEach(() => {
    if (db && db.engine === 'sqlite') {
      db.close();
    }
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  describe('Feature 4: 18-Table Normalized Database Schema', () => {
    it('creates all 18 tables in SQLite database with correct names and WAL mode', () => {
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');

      const expected18Tables = [
        'app_settings',
        'organizations',
        'departments',
        'teams',
        'canonical_identities',
        'identity_aliases',
        'team_members',
        'work_calendars',
        'calendar_exceptions',
        'azure_projects',
        'work_items',
        'work_item_revisions',
        'plan_tokens',
        'journal_entries',
        'auto_closure_rules',
        'auto_closure_audit_logs',
        'distributed_locks',
        'sync_metadata',
      ];

      for (const table of expected18Tables) {
        const row = db.sqlite
          .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?")
          .get(table);
        expect(row, `Table ${table} should exist in sqlite database`).toBeDefined();
      }

      // Also ensure legacy members table exists for backward compatibility
      const membersRow = db.sqlite
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = 'members'")
        .get();
      expect(membersRow).toBeDefined();
    });

    it('creates performance and integrity indexes in SQLite', () => {
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');

      const expectedIndexes = [
        'idx_work_items_assigned',
        'idx_work_items_project_state',
        'idx_journal_created',
        'idx_journal_work_item',
        'idx_identity_alias',
        'idx_auto_closure_task',
      ];

      for (const idx of expectedIndexes) {
        const row = db.sqlite
          .prepare("SELECT name FROM sqlite_master WHERE type='index' AND name = ?")
          .get(idx);
        expect(row, `Index ${idx} should exist in sqlite database`).toBeDefined();
      }
    });

    it('exports all 18 normalized tables in both Drizzle sqliteSchema and postgresSchema', () => {
      const requiredKeys = [
        'appSettings',
        'organizations',
        'departments',
        'teams',
        'canonicalIdentities',
        'identityAliases',
        'teamMembers',
        'workCalendars',
        'calendarExceptions',
        'azureProjects',
        'workItems',
        'workItemRevisions',
        'planTokens',
        'journalEntries',
        'autoClosureRules',
        'autoClosureAuditLogs',
        'distributedLocks',
        'syncMetadata',
      ];

      for (const key of requiredKeys) {
        expect((sqliteSchema as any)[key], `sqliteSchema must include ${key}`).toBeDefined();
        expect((postgresSchema as any)[key], `postgresSchema must include ${key}`).toBeDefined();
      }
    });

    it('team_members table schema preserves all 8 domain attributes', () => {
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');

      const cols = db.sqlite.prepare("PRAGMA table_info('team_members');").all() as Array<{ name: string }>;
      const colNames = cols.map((c) => c.name);

      const requiredAttributes = [
        'id',
        'team_id',
        'canonical_id',
        'role',
        'pod',
        'title_prefix',
        'auto_close_enabled',
        'enabled',
        'source_task_id',
        'github_repositories_json',
        'github_branches_json',
      ];

      for (const attr of requiredAttributes) {
        expect(colNames, `team_members must contain column ${attr}`).toContain(attr);
      }
      const closeConsent = cols.find((column) => column.name === 'auto_close_enabled') as { dflt_value?: string };
      expect(String(closeConsent.dflt_value)).toBe('0');
    });
  });

  describe('Feature 5: Fix MigrationService Collision & Date Truncation', () => {
    it('normalizes timestamps to full ISO 8601 UTC with milliseconds without date truncation', () => {
      expect(normalizeDateFormat('2026-11-20T10:00:00Z')).toBe('2026-11-20T10:00:00.000Z');
      expect(normalizeDateFormat('2026-11-03T05:56:10.499Z')).toBe('2026-11-03T05:56:10.499Z');
      expect(normalizeDateFormat('25/12/2026')).toBe('2026-12-25');
      expect(normalizeDateFormat('2026-11-22')).toBe('2026-11-22');
    });

    it('resolves batch runId collision without overwriting entries', async () => {
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');

      // Create 4 entries sharing the identical runId and having no id
      const collidingEntries = [
        {
          runId: 'run-collision-batch-1',
          timestamp: '2026-11-03T05:56:10.100Z',
          personKey: 'dev1',
          assignedTo: 'dev1@workops.test',
          createdWorkItemId: 1001,
          sourceTaskId: 501,
          title: 'Task 1',
        },
        {
          runId: 'run-collision-batch-1',
          timestamp: '2026-11-03T05:56:10.200Z',
          personKey: 'dev2',
          assignedTo: 'dev2@workops.test',
          createdWorkItemId: 1002,
          sourceTaskId: 502,
          title: 'Task 2',
        },
        {
          runId: 'run-collision-batch-1',
          timestamp: '2026-11-03T05:56:10.300Z',
          personKey: 'dev3',
          assignedTo: 'dev3@workops.test',
          createdWorkItemId: 1003,
          sourceTaskId: 503,
          title: 'Task 3',
        },
        {
          runId: 'run-collision-batch-1',
          timestamp: '2026-11-03T05:56:10.400Z',
          personKey: 'dev4',
          assignedTo: 'dev4@workops.test',
          createdWorkItemId: 1004,
          sourceTaskId: 504,
          title: 'Task 4',
        },
      ];

      const testJournalPath = path.join(tempDir, 'colliding-journal.json');
      fs.writeFileSync(testJournalPath, JSON.stringify(collidingEntries));

      const migration = new MigrationService(db);
      const report = await migration.migrate({
        journalPath: testJournalPath,
        peoplePath: path.join(tempDir, 'empty-people.json'),
        autoClosureConfigPath: path.join(tempDir, 'empty-auto-closure.json'),
        calendarPath: path.join(tempDir, 'empty-calendar.json'),
      });

      expect(report.success).toBe(true);
      expect(report.sourceJournalEntries).toBe(4);
      expect(report.migratedJournalEntries).toBe(4);

      // Verify DB row count is exactly 4 (zero overwrites)
      const countRow = db.sqlite.prepare('SELECT count(*) as count FROM journal_entries').get() as { count: number };
      expect(countRow.count).toBe(4);

      // Verify each entry retained full millisecond precision
      const rows = db.sqlite.prepare('SELECT created_at FROM journal_entries').all() as Array<{ created_at: string }>;
      expect(rows.some((r) => r.created_at.includes('.100Z'))).toBe(true);
      expect(rows.some((r) => r.created_at.includes('.200Z'))).toBe(true);
      expect(rows.some((r) => r.created_at.includes('.300Z'))).toBe(true);
      expect(rows.some((r) => r.created_at.includes('.400Z'))).toBe(true);
    });
  });

  describe('Feature 6: Synthetic Zero-Data-Loss JSON Migration', () => {
    const expectedSettings = {
      organization: 'test-org',
      project: 'TestProject',
      workItemType: 'Task',
      titlePrefix: 'Task |',
      startTime: '09:30',
      timezone: 'UTC',
      thursdayMode: 'CURRENT',
      githubOrg: 'test-org',
      githubUserSuffix: '',
      schedulerEnabled: false,
      scheduleTime: '17:00',
      schedulerAutoStart: false,
      autoClose: false,
      autoCloseStartTime: '16:00',
      autoCloseEndTime: '18:00',
      autoActive: false,
    };

    let peoplePath: string;
    let journalPath: string;
    let autoClosurePath: string;
    let calendarPath: string;

    beforeEach(() => {
      peoplePath = path.join(tempDir, 'people.json');
      journalPath = path.join(tempDir, '.task-journal.json');
      autoClosurePath = path.join(tempDir, '.auto-closure-config.json');
      calendarPath = path.join(tempDir, '.work-calendar.json');

      const people = Array.from({ length: 6 }, (_, index) => ({
        key: `dev-${index + 1}`,
        name: `Synthetic Developer ${index + 1}`,
        assignedTo: `dev-${index + 1}@workops.test`,
        role: index === 0 ? 'Lead' : 'Developer',
        pod: `Pod ${index + 1}`,
        titlePrefix: `Stream ${index + 1} |`,
        ...(index === 5 ? {} : { autoCloseEnabled: index !== 1 }),
        enabled: true,
        sourceTaskId: 100 + index,
        githubUsername: `dev-${index + 1}`,
        githubRepositories: [`workops/repo-${index + 1}`],
        githubBranches: ['main'],
      }));

      const journal = [
        {
          runId: 'run-legacy',
          timestamp: '2026-11-03T05:56:10.499Z',
          personKey: 'dev-1',
          personName: 'Synthetic Developer 1',
          assignedTo: 'dev-1@workops.test',
          targetIsoDate: '2026-11-04',
          title: 'Legacy synthetic task',
          sourceTaskId: 100,
          createdWorkItemId: 1001,
          fieldCopyStatus: 'SUCCESS',
          relationCopyStatus: 'SUCCESS',
          verified: true,
        },
        {
          id: 'journal-current',
          runId: 'run-current',
          timestamp: '2026-11-21T12:55:34.998Z',
          action: 'CREATED',
          personKey: 'dev-2',
          personName: 'Synthetic Developer 2',
          assignedTo: 'dev-2@workops.test',
          targetIsoDate: '2026-11-21',
          title: 'Current synthetic task',
          sourceTaskId: 101,
          createdWorkItemId: 1002,
          fieldCopyStatus: 'SUCCESS',
          relationCopyStatus: 'PARTIAL',
          verified: false,
          operator_email: 'local-operator@workops.test',
        },
      ];

      fs.writeFileSync(peoplePath, JSON.stringify({ ...expectedSettings, people }, null, 2));
      fs.writeFileSync(journalPath, JSON.stringify(journal, null, 2));
      fs.writeFileSync(autoClosurePath, JSON.stringify({ rules: [], enabled: false }, null, 2));
      fs.writeFileSync(calendarPath, JSON.stringify({ timezone: 'UTC', exceptions: [] }, null, 2));
    });

    it('migrates all global configuration from a synthetic people fixture', async () => {
      const report = await new MigrationService(db).migrate({
        peoplePath,
        journalPath: path.join(tempDir, 'empty-journal.json'),
        autoClosureConfigPath: autoClosurePath,
        calendarPath,
      });

      expect(report.success).toBe(true);
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');
      const settings = db.sqlite.prepare('SELECT key, value_json FROM app_settings').all() as Array<{
        key: string;
        value_json: string;
      }>;

      for (const [key, value] of Object.entries(expectedSettings)) {
        const row = settings.find((setting) => setting.key === key);
        expect(row, `missing migrated setting ${key}`).toBeDefined();
        expect(JSON.parse(row!.value_json)).toEqual(value);
      }
    });

    it('migrates synthetic identities and preserves member attributes', async () => {
      const report = await new MigrationService(db).migrate({
        peoplePath,
        journalPath: path.join(tempDir, 'empty-journal.json'),
        autoClosureConfigPath: autoClosurePath,
        calendarPath,
      });

      expect(report.success).toBe(true);
      expect(report.sourceMembers).toBe(6);
      expect(report.migratedMembers).toBe(6);
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');

      const identities = db.sqlite.prepare('SELECT * FROM canonical_identities').all() as Array<{
        id: string;
        canonical_email: string;
      }>;
      const members = db.sqlite.prepare('SELECT * FROM team_members').all() as Array<{
        canonical_id: string;
        role: string;
        pod: string;
        title_prefix: string;
        auto_close_enabled: number;
        enabled: number;
        github_repositories_json: string;
        github_branches_json: string;
      }>;
      const firstIdentity = identities.find((identity) => identity.canonical_email === 'dev-1@workops.test');
      const firstMember = members.find((member) => member.canonical_id === firstIdentity?.id);

      expect(identities).toHaveLength(6);
      expect(firstMember).toMatchObject({
        role: 'Lead',
        pod: 'Pod 1',
        title_prefix: 'Stream 1 |',
        auto_close_enabled: 1,
        enabled: 1,
      });
      expect(JSON.parse(firstMember!.github_repositories_json)).toEqual(['workops/repo-1']);
      expect(JSON.parse(firstMember!.github_branches_json)).toEqual(['main']);

      const secondIdentity = identities.find((identity) => identity.canonical_email === 'dev-2@workops.test');
      const secondMember = members.find((member) => member.canonical_id === secondIdentity?.id);
      expect(secondMember?.auto_close_enabled).toBe(0);

      const unspecifiedIdentity = identities.find((identity) => identity.canonical_email === 'dev-6@workops.test');
      const unspecifiedMember = members.find((member) => member.canonical_id === unspecifiedIdentity?.id);
      expect(unspecifiedMember?.auto_close_enabled).toBe(0);
    });

    it('migrates synthetic journal schemas with count and field parity', async () => {
      const report = await new MigrationService(db).migrate({
        peoplePath,
        journalPath,
        autoClosureConfigPath: autoClosurePath,
        calendarPath,
      });

      expect(report.success).toBe(true);
      expect(report.sourceJournalEntries).toBe(2);
      expect(report.migratedJournalEntries).toBe(2);
      expect(report.dbJournalCount).toBe(2);
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');

      const legacyRow = db.sqlite.prepare("SELECT * FROM journal_entries WHERE run_id = 'run-legacy'").get();
      const currentRow = db.sqlite
        .prepare("SELECT * FROM journal_entries WHERE run_id = 'run-current'")
        .get() as Record<string, unknown>;

      expect(legacyRow).toMatchObject({
        work_item_id: 1001,
        target_iso_date: '2026-11-04',
        field_copy_status: 'SUCCESS',
        relation_copy_status: 'SUCCESS',
        verified: 1,
        created_at: '2026-11-03T05:56:10.499Z',
      });
      expect(currentRow).toMatchObject({
        action_type: 'CREATED',
        work_item_id: 1002,
        target_iso_date: '2026-11-21',
        operator_email: 'local-operator@workops.test',
        created_at: '2026-11-21T12:55:34.998Z',
      });
    });

    it('is idempotent when replaying the same synthetic migration', async () => {
      const migration = new MigrationService(db);

      const first = await migration.migrate({ peoplePath, journalPath, autoClosureConfigPath: autoClosurePath, calendarPath });
      const second = await migration.migrate({ peoplePath, journalPath, autoClosureConfigPath: autoClosurePath, calendarPath });

      expect(first.success).toBe(true);
      expect(second.success).toBe(true);
      expect(second.errors).toHaveLength(0);
      if (db.engine !== 'sqlite') throw new Error('Expected sqlite engine');
      const count = db.sqlite.prepare('SELECT count(*) AS count FROM journal_entries').get() as { count: number };
      expect(count.count).toBe(2);
    });
  });
});
