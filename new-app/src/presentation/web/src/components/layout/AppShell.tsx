import React, { useCallback, useEffect, useState } from 'react';
import { Header } from './Header.js';
import { Navigation } from './Navigation.js';
import { Toast, type ToastMessage } from '../common/Toast.js';
import { useSession } from '../../hooks/useSession.js';
import { useTheme } from '../../hooks/useTheme.js';
import { DailyWorkflowWorkspace } from '../workspaces/DailyWorkflowWorkspace.js';
import { TeamPlanningWorkspace } from '../workspaces/TeamPlanningWorkspace.js';
import { GovernanceWorkspace } from '../workspaces/GovernanceWorkspace.js';
import { AzureIntelligenceWorkspace } from '../workspaces/AzureIntelligenceWorkspace.js';
import type { WorkspaceId, SubViewId } from '../../types/index.js';
import { resolveScreen, resolveScreenBySubView } from '../../screens/registry.js';

export function AppShell() {
  const { session, isViewer } = useSession();
  const { theme, toggleTheme } = useTheme();

  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceId>('daily');
  const [currentSubView, setCurrentSubView] = useState<SubViewId>('mywork');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const handleHash = () => {
      const screen = resolveScreen(window.location.hash);
      if (!screen?.navigable) return;
      setCurrentWorkspace(screen.workspace);
      setCurrentSubView(screen.subView);
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleNavigate = (ws: WorkspaceId, subView?: SubViewId) => {
    setCurrentWorkspace(ws);
    const view =
      subView ||
      (ws === 'daily' ? 'mywork' : ws === 'planning' ? 'planner' : ws === 'governance' ? 'journal' : 'azure-overview');
    setCurrentSubView(view);
    window.location.hash = resolveScreenBySubView(view)?.route ?? view;
  };

  const currentScreen = resolveScreenBySubView(currentSubView);
  const pageTitle = currentScreen?.title ?? '3in1 Work';
  const pageSubtitle = currentScreen?.subtitle;

  return (
    <div className="app flex min-h-screen bg-bg text-text">
      {/* Skip to Content for WCAG keyboard accessibility */}
      <a
        href="#main"
        className="skip-link sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-on-accent focus:rounded focus:shadow-lg focus:outline-none"
      >
        Skip to content
      </a>

      {/* Navigation Sidebar */}
      <Navigation
        currentWorkspace={currentWorkspace}
        currentSubView={currentSubView}
        onNavigate={handleNavigate}
        mobileOpen={mobileNavOpen}
        onCloseMobile={closeMobileNav}
      />

      {/* Main Content Area */}
      <main id="main" tabIndex={-1} className="main flex-1 p-4 md:p-8 overflow-y-auto focus:outline-none">
        <Header
          title={pageTitle}
          subtitle={pageSubtitle}
          session={session}
          theme={theme}
          onToggleTheme={toggleTheme}
          onQuickRun={() => handleNavigate('planning', 'planner')}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          mobileNavOpen={mobileNavOpen}
        />

        {/* Workspace Views */}
        {currentWorkspace === 'daily' && (
          <DailyWorkflowWorkspace
            subView={currentSubView}
            isViewer={isViewer}
            currentUser={session.user}
            onNotify={addToast}
          />
        )}

        {currentWorkspace === 'planning' && (
          <TeamPlanningWorkspace
            subView={currentSubView}
            isViewer={isViewer}
            onNotify={addToast}
          />
        )}

        {currentWorkspace === 'governance' && (
          <GovernanceWorkspace
            subView={currentSubView}
            session={session}
            isViewer={isViewer}
            onNotify={addToast}
          />
        )}

        {currentWorkspace === 'intelligence' && (
          <AzureIntelligenceWorkspace
            subView={currentSubView}
            onNotify={addToast}
          />
        )}

        {/* Floating Toast Notification Container */}
        <Toast toasts={toasts} onDismiss={removeToast} />
      </main>
    </div>
  );
}
