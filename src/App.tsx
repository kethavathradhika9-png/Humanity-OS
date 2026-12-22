/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { fetchHealth, type HealthStatus } from './lib/aiClient';
import {
  deleteAccountData,
  getActiveUserId,
  loadGuestWorkspace,
  loadWorkspace,
  saveWorkspace,
  setActiveUserId,
} from './lib/storage';
import type { ModuleId, WorkspaceState } from './types/humanity';

export default function App() {
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [activeModule, setActiveModule] = useState<ModuleId>('home');
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'register' | 'login'>('register');
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    fetchHealth().then((status) => {
      if (status) setHealth(status);
    });
    const activeId = getActiveUserId();
    if (activeId) {
      const existing = loadWorkspace(activeId);
      if (existing) {
        setWorkspace(existing);
      }
    }
  }, []);

  function updateWorkspace(updater: (prev: WorkspaceState) => WorkspaceState) {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveWorkspace(next);
      return next;
    });
  }

  function enterDemoWorkspace() {
    const guest = loadGuestWorkspace();
    setActiveUserId(guest.profile.id);
    setWorkspace(guest);
    setAuthModalOpen(false);
    setView('workspace');
    setActiveModule('home');
    window.scrollTo({ top: 0 });
  }

  function handleAuthenticated(state: WorkspaceState) {
    setWorkspace(state);
    setAuthModalOpen(false);
    setView('workspace');
    setActiveModule('home');
    window.scrollTo({ top: 0 });
  }

  function handleStartJourney() {
    if (workspace) {
      setView('workspace');
      window.scrollTo({ top: 0 });
      return;
    }
    setAuthModalMode('register');
    setAuthModalOpen(true);
  }

  function handleSignIn() {
    setAuthModalMode('login');
    setAuthModalOpen(true);
  }

  function handleSignOut() {
    setActiveUserId(null);
    setWorkspace(null);
    setView('landing');
    window.scrollTo({ top: 0 });
  }

  function handleDeleteAccount() {
    if (workspace) {
      deleteAccountData(workspace.profile.id);
    }
    setWorkspace(null);
    setView('landing');
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      {view === 'workspace' && workspace ? (
        <WorkspaceShell
          state={workspace}
          activeModule={activeModule}
          health={health}
          onSelectModule={setActiveModule}
          onUpdateState={updateWorkspace}
          onBackToLanding={() => {
            setView('landing');
            window.scrollTo({ top: 0 });
          }}
          onSignOut={handleSignOut}
          onDeleteAccount={handleDeleteAccount}
        />
      ) : (
        <LandingPage
          onStartJourney={handleStartJourney}
          onExploreEcosystem={enterDemoWorkspace}
          onSignIn={handleSignIn}
        />
      )}

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        onContinueGuest={enterDemoWorkspace}
      />
    </>
  );
}
