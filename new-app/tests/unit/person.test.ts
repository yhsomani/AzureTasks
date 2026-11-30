import { describe, it, expect } from 'vitest';
import {
  createPersonKey,
  normalizeIdentity,
  matchesPerson,
  identitiesMatch,
  validatePerson,
  Person,
} from '../../src/domain/entities/person';

describe('person: identity handling', () => {
  it('creates a stable key from an identity', () => {
    expect(createPersonKey('Alex.Developer@Example.com')).toBe('alex.developer@example.com');
    expect(createPersonKey('  John Doe  ')).toBe('john_doe');
  });

  it('normalizes identities by trim + lowercase', () => {
    expect(normalizeIdentity('  A@B.COM ')).toBe('a@b.com');
  });

  it('matches identities case-insensitively and ignoring whitespace', () => {
    expect(identitiesMatch(' A@B.com ', 'a@b.COM')).toBe(true);
    expect(identitiesMatch('a@b.com', 'c@d.com')).toBe(false);
    expect(identitiesMatch('a@b.com', 'a@b.co')).toBe(false);
  });

  it('rejects cross-domain, substring and same-local-part identity collisions', () => {
    const person = { key: 'member', name: 'Alex Employee', assignedTo: 'alex@company.example' };
    expect(matchesPerson({ uniqueName: 'alex@evil.example', displayName: 'Alex Employee' }, person)).toBe(false);
    expect(matchesPerson('Alex Employee (contractor)', person)).toBe(false);
    expect(matchesPerson('alex@company.example.evil.example', person)).toBe(false);
    expect(matchesPerson('alex@company.example', person)).toBe(true);
    expect(matchesPerson({ uniqueName: 'ALEX@company.example', displayName: 'Someone' }, person)).toBe(true);
    expect(matchesPerson({ displayName: 'Alex Employee' }, person)).toBe(true);
  });

  it('does not partially match domains', () => {
    expect(identitiesMatch('user@b.com', 'user@b.com.evil.com')).toBe(false);
  });
});

describe('person: validation', () => {
  it('accepts a complete person', () => {
    const result = validatePerson({ key: 'p1', name: 'A', assignedTo: 'a@b.com' });
    expect(result.valid).toBe(true);
  });

  it('rejects missing fields', () => {
    expect(validatePerson({ key: '', name: '', assignedTo: '' }).valid).toBe(false);
  });
});

describe('person: Person entity', () => {
  it('constructs and defaults enabled to true', () => {
    const p = new Person({ key: 'p1', name: 'A', assignedTo: 'a@b.com' });
    expect(p.enabled).toBe(true);
    expect(p.toConfig().assignedTo).toBe('a@b.com');
  });

  it('does not implicitly opt members into lifecycle actions', () => {
    const p = new Person({ key: 'p1', name: 'A', assignedTo: 'a@b.com' });
    expect(p.hasActionConsent('create')).toBe(false);
    expect(p.hasActionConsent('activate')).toBe(false);
    expect(p.hasActionConsent('close')).toBe(false);
  });

  it('keeps create, activation, and closure consent independent', () => {
    const p = new Person({
      key: 'p1',
      name: 'A',
      assignedTo: 'a@b.com',
      autoCreateEnabled: true,
      autoActivateEnabled: false,
      autoCloseEnabled: true,
    });
    expect(p.hasActionConsent('create')).toBe(true);
    expect(p.hasActionConsent('activate')).toBe(false);
    expect(p.hasActionConsent('close')).toBe(true);
  });

  it('treats explicit action consent denial as authoritative over legacy flags', () => {
    const p = new Person({
      key: 'p1', name: 'A', assignedTo: 'a@b.com',
      actionConsents: { create: false, activate: false, close: false },
      autoCreateEnabled: true,
      autoActivateEnabled: true,
      autoCloseEnabled: true,
    });
    expect(p.actionConsents).toEqual({ create: false, activate: false, close: false });
  });

  it('preserves validated GitHub repository and branch scopes', () => {
    const p = new Person({ key: 'p', name: 'A', assignedTo: 'a@b.com',
      githubRepositories: ['team/repo'], githubBranches: ['main', 'release/v2'] });
    expect(p.toConfig().githubRepositories).toEqual(['team/repo']);
    expect(p.toConfig().githubBranches).toEqual(['main', 'release/v2']);
  });

  it('preserves explicit disabled flag', () => {
    const p = new Person({ key: 'p1', name: 'A', assignedTo: 'a@b.com', enabled: false });
    expect(p.enabled).toBe(false);
  });

  it('matches identity case-insensitively', () => {
    const p = new Person({ key: 'p1', name: 'A', assignedTo: 'A@B.com' });
    expect(p.matchesIdentity('a@b.COM')).toBe(true);
  });

  it('throws on invalid config', () => {
    expect(() => new Person({ key: '', name: '', assignedTo: '' })).toThrow();
  });
});
