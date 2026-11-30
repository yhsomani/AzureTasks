import { afterEach, describe, expect, it } from 'vitest';
import { createDatabase } from '../../src/infrastructure/persistence/database.js';
import { RelationalConfigRepository } from '../../src/infrastructure/config/relational-config-repo.js';

const resources: Array<{ close(): void }> = [];

afterEach(() => {
  while (resources.length) resources.pop()?.close();
});

describe('RelationalConfigRepository action consents', () => {
  it('round-trips explicit per-action consent from the cached people projection', async () => {
    const db = createDatabase({ engine: 'sqlite', sqlitePath: ':memory:' });
    resources.push(db);
    const repository = new RelationalConfigRepository(db);
    await repository.savePeople([{
      key: 'alex',
      name: 'Alex',
      assignedTo: 'alex@example.test',
      enabled: true,
      actionConsents: { create: true, activate: false, close: true },
    }]);

    const loaded = await repository.load();
    const person = loaded.people.find((entry) => entry.key === 'alex');

    expect(person?.actionConsents).toEqual({ create: true, activate: false, close: true });
    expect(person?.autoCreateEnabled).toBe(true);
    expect(person?.autoActivateEnabled).toBe(false);
    expect(person?.autoCloseEnabled).toBe(true);
  });

  it('round-trips tenant lifecycle mappings through settings persistence', async () => {
    const db = createDatabase({ engine: 'sqlite', sqlitePath: ':memory:' });
    resources.push(db);
    const repository = new RelationalConfigRepository(db);
    await repository.saveSettings({
      tenantLifecycleMapping: {
        create: { toState: 'New' },
        activate: { fromStates: ['New'], toState: 'Active' },
        close: { fromStates: ['Active'], toState: 'Closed' },
      },
    });

    expect((await repository.load()).tenantLifecycleMapping).toEqual({
      create: { toState: 'New' },
      activate: { fromStates: ['New'], toState: 'Active' },
      close: { fromStates: ['Active'], toState: 'Closed' },
    });
  });

  it('does not turn cached-only legacy flags into opt-in', async () => {
    const db = createDatabase({ engine: 'sqlite', sqlitePath: ':memory:' });
    resources.push(db);
    const repository = new RelationalConfigRepository(db);
    await repository.savePeople([{ key: 'legacy', name: 'Legacy', assignedTo: 'legacy@example.test', autoCloseEnabled: true }]);
    if (db.engine !== 'sqlite') throw new Error('Expected SQLite test database');
    db.sqlite.prepare('DELETE FROM team_members').run();
    db.sqlite.prepare('DELETE FROM canonical_identities').run();

    const loaded = await repository.load();
    expect(loaded.people.find((entry) => entry.key === 'legacy')?.actionConsents?.close).toBe(false);
  });

  it('does not turn legacy close flags into relational opt-in', async () => {
    const db = createDatabase({ engine: 'sqlite', sqlitePath: ':memory:' });
    resources.push(db);
    const repository = new RelationalConfigRepository(db);
    await repository.savePeople([{ key: 'sam', name: 'Sam', assignedTo: 'sam@example.test', autoCloseEnabled: true }]);

    const loaded = await repository.load();
    expect(loaded.people.find((entry) => entry.key === 'sam')?.actionConsents?.close).toBe(false);
    expect(loaded.people.find((entry) => entry.key === 'sam')?.autoCloseEnabled).toBe(false);
  });
});
