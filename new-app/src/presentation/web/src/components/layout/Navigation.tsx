import React, { useEffect, useRef } from 'react';
import {
  Activity,
  BarChart3,
  CalendarDays,
  CircleAlert,
  ClipboardList,
  GitBranch,
  Home,
  ListTodo,
  Settings,
  ShieldCheck,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import type { WorkspaceId, SubViewId } from '../../types/index.js';
import { navigationScreens, resolveScreenBySubView, type NavigationGroup } from '../../screens/registry.js';
import { trapModalFocus } from '../common/Modal.js';

export interface NavigationProps {
  currentWorkspace: WorkspaceId;
  currentSubView: SubViewId;
  onNavigate: (workspace: WorkspaceId, subView?: SubViewId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Navigation({
  currentWorkspace: _currentWorkspace,
  currentSubView,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: NavigationProps) {
  const groupDefinitions: ReadonlyArray<{ id: NavigationGroup; label: string }> = [
    { id: 'observe', label: 'Observe' },
    { id: 'change', label: 'Change' },
    { id: 'automate', label: 'Automate' },
    { id: 'delivery', label: 'Delivery' },
    { id: 'manage', label: 'Manage' },
    { id: 'investigate', label: 'Investigate' },
  ];
  const iconBySubView: Record<SubViewId, LucideIcon> = {
    dashboard: ClipboardList,
    mywork: Home,
    explorer: BarChart3,
    burndown: BarChart3,
    planner: CalendarDays,
    lifecycle: Workflow,
    people: Users,
    calendar: CalendarDays,
    scheduler: Workflow,
    journal: ShieldCheck,
    logs: Activity,
    settings: Settings,
    'azure-overview': BarChart3,
    'azure-builds': Workflow,
    'azure-teams': Users,
    unassigned: CircleAlert,
    'sprint-progress': BarChart3,
  };
  const groups = groupDefinitions
    .map((group) => ({
      ...group,
      screens: navigationScreens.filter((screen) => screen.navGroup === group.id),
    }))
    .filter((group) => group.screens.length > 0);
  const asideRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobile();
        return;
      }
      trapModalFocus(event, asideRef.current);
    };
    document.addEventListener('keydown', handleKeyDown);
    const frame = window.requestAnimationFrame?.(() => asideRef.current?.querySelector<HTMLElement>('button')?.focus());
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (frame !== undefined) window.cancelAnimationFrame?.(frame);
      returnFocusRef.current?.focus();
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          id="navBackdrop"
          className="nav-backdrop open fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        ref={asideRef}
        id="sidebar"
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen ? 'true' : undefined}
        aria-label={mobileOpen ? 'Primary navigation drawer' : undefined}
        className={`sidebar ${mobileOpen ? 'open' : ''} fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border transform transition-transform duration-200 ease-in-out md:translate-x-0 md:static md:w-60 flex flex-col ${
          mobileOpen ? 'visible translate-x-0' : 'invisible md:visible -translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="brand flex items-center gap-3">
            <div className="brand-mark w-8 h-8 rounded bg-surface-card border border-border flex items-center justify-center font-bold text-accent" aria-hidden="true">
              <ListTodo size={18} strokeWidth={2.2} />
            </div>
            <div>
              <strong className="block text-sm text-text font-bold">3in1 Work</strong>
              <span className="text-xs text-text-muted">Plan. Focus. Deliver.</span>
            </div>
          </div>
          <button
            type="button"
            className="md:hidden p-2 text-text-muted hover:text-text min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        <nav className="nav flex-1 px-3 py-4 space-y-6 overflow-y-auto" aria-label="Primary navigation">
          {groups.map((group) => (
            <div key={group.id} className="nav-group">
              <span className="nav-group-label px-3 text-xs font-semibold text-text-muted uppercase tracking-wider block mb-2">
                {group.label}
              </span>

              <div className="space-y-1">
                {group.screens.map((screen) => {
                  const Icon = iconBySubView[screen.subView];
                  const isSelected = resolveScreenBySubView(currentSubView)?.id === screen.id;
                  return (
                    <button
                      key={screen.id}
                      type="button"
                      id={`view-${screen.subView}`}
                      data-view={screen.route}
                      aria-current={isSelected ? 'page' : undefined}
                      onClick={() => {
                        onNavigate(screen.workspace, screen.subView);
                        onCloseMobile();
                      }}
                      className={`nav-item w-full flex items-center gap-3 px-3 py-2 text-sm rounded font-medium transition-colors text-left min-h-[44px] ${
                        isSelected
                          ? 'active bg-accent/15 text-accent font-semibold'
                          : 'text-text hover:bg-surface-card hover:text-text'
                      }`}
                    >
                      <span className="nav-icon" aria-hidden="true">
                        <Icon size={16} strokeWidth={1.8} />
                      </span>
                      <span>{screen.navLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-border text-xs text-text-muted">
          <span className="integration-note">
            <GitBranch size={13} aria-hidden="true" />
            Azure DevOps integration
          </span>
        </div>
      </aside>
    </>
  );
}
