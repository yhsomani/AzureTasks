// @vitest-environment jsdom
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Navigation } from '../../src/presentation/web/src/components/layout/Navigation.js';
import { StatePanel } from '../../src/presentation/web/src/components/common/StatePanel.js';
import { DataTable } from '../../src/presentation/web/src/components/common/DataTable.js';
import { FormField } from '../../src/presentation/web/src/components/common/FormField.js';
import { resolveScreen, screenRegistry } from '../../src/presentation/web/src/screens/registry.js';

describe('W09 frontend foundation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('registers every S01-S13 contract and preserves legacy redirects', () => {
    expect(screenRegistry.slice(0, 13).map(({ id }) => id)).toEqual(
      Array.from({ length: 13 }, (_, index) => `S${String(index + 1).padStart(2, '0')}`),
    );
    expect(resolveScreen('overview')?.id).toBe('S02');
    expect(resolveScreen('burndown')?.id).toBe('S05');
    expect(resolveScreen('journal')?.id).toBe('S11');
    expect(resolveScreen('scheduler')?.id).toBe('S10');
  });

  it('shows truthful loading, empty, partial, stale, and error states', () => {
    const { rerender } = render(<StatePanel state="loading" title="Loading results" />);
    expect(screen.getByRole('status').textContent).toContain('Loading results');

    rerender(<StatePanel state="empty" title="No tasks match this scope" action={<button>Change filters</button>} />);
    expect(screen.getByText('Change filters')).toBeDefined();

    rerender(
      <StatePanel
        state="partial"
        title="Results incomplete"
        description="3 of 5 members were checked."
        lastChecked="2026-11-30T04:00:00Z"
      />,
    );
    expect(screen.getByText(/3 of 5 members/)).toBeDefined();
    expect(screen.getByText(/Last checked/)).toBeDefined();

    rerender(<StatePanel state="stale" title="Last checked 10 minutes ago" description="Refresh failed." />);
    expect(screen.getByText('Refresh failed.')).toBeDefined();

    rerender(<StatePanel state="error" title="Tasks unavailable" description="No remote change was attempted." />);
    expect(screen.getByRole('alert').textContent).toContain('No remote change was attempted.');
  });

  it('provides a labelled table region and accessible form errors', () => {
    render(
      <>
        <DataTable
          caption="Scoped tasks"
          columns={[{ key: 'member', header: 'Member' }, { key: 'state', header: 'State' }]}
          rows={[{ member: 'Alex', state: 'Active' }]}
          getRowKey={(row) => row.member}
        />
        <p id="member-context">Selected member is a data scope.</p>
        <FormField id="member" label="Member" error="Select at least one member">
          <input id="member" aria-invalid="true" aria-describedby="member-context" />
        </FormField>
      </>,
    );

    expect(screen.getByRole('region', { name: 'Scoped tasks' })).toBeDefined();
    expect(screen.getByRole('table', { name: 'Scoped tasks' })).toBeDefined();
    expect(screen.getByLabelText('Member').getAttribute('aria-describedby')).toContain('member-context');
    expect(screen.getByLabelText('Member').getAttribute('aria-describedby')).toContain('member-error');
    expect(screen.getByText('Select at least one member')).toBeDefined();
  });

  it('removes a closed mobile drawer from keyboard and assistive visibility', () => {
    const { container } = render(
      <Navigation
        currentWorkspace="daily"
        currentSubView="mywork"
        onNavigate={vi.fn()}
        mobileOpen={false}
        onCloseMobile={vi.fn()}
      />,
    );

    expect(container.querySelector('aside')?.className).toContain('invisible');
  });

  it('builds registry-driven navigation and closes the mobile drawer with Escape', () => {
    const onNavigate = vi.fn();
    const onCloseMobile = vi.fn();
    render(
      <Navigation
        currentWorkspace="daily"
        currentSubView="mywork"
        onNavigate={onNavigate}
        mobileOpen
        onCloseMobile={onCloseMobile}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeDefined();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseMobile).toHaveBeenCalledTimes(1);
  });
});
