import React, { useState } from 'react';
import {
  LayoutDashboard,
  Network,
  Lightbulb,
  Compass,
  Users,
  Globe,
  CheckSquare,
  BookOpen,
  BarChart3,
  FlaskConical,
  MessageSquare,
  Settings,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';
import type { HealthStatus } from '../lib/aiClient';
import type { ModuleId, WorkspaceState } from '../types/humanity';
import { HomeModule } from './modules/HomeModule';
import { PotentialMapModule } from './modules/PotentialMapModule';
import { IdeaEngineModule } from './modules/IdeaEngineModule';
import { OpportunityRadarModule } from './modules/OpportunityRadarModule';
import { MatchingModule } from './modules/MatchingModule';
import { ProblemsModule } from './modules/ProblemsModule';
import { ExecutionModule } from './modules/ExecutionModule';
import { ResourcesModule } from './modules/ResourcesModule';
import { ImpactModule } from './modules/ImpactModule';
import { LabModule } from './modules/LabModule';
import { CompanionModule } from './modules/CompanionModule';
import { SettingsModule } from './modules/SettingsModule';

interface WorkspaceShellProps {
  state: WorkspaceState;
  activeModule: ModuleId;
  health: HealthStatus | null;
  onSelectModule: (module: ModuleId) => void;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
  onBackToLanding: () => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

const NAV_GROUPS: {
  group: string;
  items: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    group: 'Command Center',
    items: [
      { id: 'home', label: 'Humanity Home', icon: LayoutDashboard },
      { id: 'potential-map', label: 'Potential Map', icon: Network },
      { id: 'companion', label: 'AI Companion', icon: MessageSquare },
    ],
  },
  {
    group: 'Build & Execute',
    items: [
      { id: 'idea-engine', label: 'Idea to Reality', icon: Lightbulb },
      { id: 'execution', label: 'Execution Engine', icon: CheckSquare },
      { id: 'lab', label: 'Humanity Lab', icon: FlaskConical },
    ],
  },
  {
    group: 'Connect & Discover',
    items: [
      { id: 'opportunity-radar', label: 'Opportunity Radar', icon: Compass },
      { id: 'matching', label: 'Human Matching', icon: Users },
      { id: 'problems', label: 'Problem Exchange', icon: Globe },
      { id: 'resources', label: 'Resource Discovery', icon: BookOpen },
    ],
  },
  {
    group: 'Outcomes & Control',
    items: [
      { id: 'impact', label: 'Impact Tracker', icon: BarChart3 },
      { id: 'settings', label: 'Settings & Privacy', icon: Settings },
    ],
  },
];

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  state,
  activeModule,
  health,
  onSelectModule,
  onUpdateState,
  onBackToLanding,
  onSignOut,
  onDeleteAccount,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeModule)?.label || 'Humanity Home';

  function select(id: ModuleId) {
    onSelectModule(id);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#0B1220] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={onBackToLanding}
          className="font-display text-base font-extrabold tracking-tight text-white whitespace-nowrap"
        >
          HUMANITY OS
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Workspace modules">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.group}>
            <div className="px-3 mb-2 text-xs font-medium text-slate-400">{grp.group}</div>
            <ul className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => select(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white font-semibold'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                      {item.id === 'settings' && unreadCount > 0 && (
                        <span className="ml-auto font-mono text-xs text-blue-200">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2.5 shrink-0">
        <div className="text-xs text-slate-300 font-medium truncate">{state.profile.name}</div>
        <div className="text-xs text-slate-400 truncate">
          {state.profile.isGuest ? 'Demo workspace (local)' : state.profile.email}
        </div>
        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center gap-2 pt-2 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Overview Page</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shrink-0 shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-[#070C17]/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>Workspace</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#0B1220]">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => select('companion')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B1220] rounded-lg whitespace-nowrap"
            >
              AI Companion
            </button>
            <button
              type="button"
              onClick={() => select('idea-engine')}
              className="px-3.5 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
            >
              New Idea
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8">
          {activeModule === 'home' && (
            <HomeModule
              state={state}
              health={health}
              onUpdateState={onUpdateState}
              onNavigate={select}
            />
          )}
          {activeModule === 'potential-map' && (
            <PotentialMapModule
              state={state}
              onUpdateState={onUpdateState}
              onNavigate={select}
            />
          )}
          {activeModule === 'idea-engine' && (
            <IdeaEngineModule state={state} health={health} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'opportunity-radar' && (
            <OpportunityRadarModule state={state} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'matching' && (
            <MatchingModule state={state} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'problems' && (
            <ProblemsModule state={state} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'execution' && (
            <ExecutionModule state={state} health={health} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'resources' && (
            <ResourcesModule state={state} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'impact' && (
            <ImpactModule state={state} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'lab' && (
            <LabModule state={state} health={health} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'companion' && (
            <CompanionModule state={state} health={health} onUpdateState={onUpdateState} />
          )}
          {activeModule === 'settings' && (
            <SettingsModule
              state={state}
              health={health}
              onUpdateState={onUpdateState}
              onSignOut={onSignOut}
              onDeleteAccount={onDeleteAccount}
            />
          )}
        </main>
      </div>
    </div>
  );
};
