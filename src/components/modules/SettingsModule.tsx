import React, { useState } from 'react';
import { Download, Trash2, ShieldCheck, Bell, LogOut } from 'lucide-react';
import { exportWorkspaceJson } from '../../lib/storage';
import { uid } from '../../lib/crypto';
import type { HealthStatus } from '../../lib/aiClient';
import type { WorkspaceState } from '../../types/humanity';

interface SettingsModuleProps {
  state: WorkspaceState;
  health: HealthStatus | null;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  state,
  health,
  onUpdateState,
  onSignOut,
  onDeleteAccount,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  function updatePref<K extends keyof WorkspaceState['profile']['preferences']>(
    key: K,
    value: WorkspaceState['profile']['preferences'][K]
  ) {
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        preferences: {
          ...prev.profile.preferences,
          [key]: value,
        },
      },
      auditLog: [
        {
          id: uid('aud'),
          action: 'Privacy preference updated',
          detail: `${String(key)} changed to ${String(value)}.`,
          timestamp: new Date().toISOString(),
        },
        ...prev.auditLog.slice(0, 49),
      ],
    }));
    setSavedNotice('Preference saved');
    setTimeout(() => setSavedNotice(''), 2000);
  }

  function markAllRead() {
    onUpdateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Account, Privacy & Data Sovereignty</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
            Settings & Privacy
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            You own your ideas, profile, and graph data. Export everything anytime or permanently erase your local workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B1220] rounded-lg"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{state.profile.isGuest ? 'Exit Demo Workspace' : 'Sign Out'}</span>
        </button>
      </div>

      {/* Honest Integration Status */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
          <h2 className="text-base font-bold text-[#0B1220]">Platform Integration Status</h2>
        </div>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200">
            <dt className="font-semibold text-[#0B1220]">Gemini AI Engine (Server-Side)</dt>
            <dd className="text-slate-600 mt-1">
              {health?.ai.configured
                ? `Configured via server environment (${health.ai.model}). Keys never reach the browser.`
                : 'Not configured yet. Add GEMINI_API_KEY in environment secrets to enable live AI generation.'}
            </dd>
          </div>
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200">
            <dt className="font-semibold text-[#0B1220]">Data Storage Mode</dt>
            <dd className="text-slate-600 mt-1">
              Browser-local persistence (Firebase cloud setup was skipped). Credentials use PBKDF2-SHA256 hashing locally. Use JSON export below for backups.
            </dd>
          </div>
        </dl>
      </section>

      {/* Privacy & IP Protection */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-[#0B1220]">Privacy & Intellectual Property Controls</h2>
          {savedNotice && <span className="text-xs font-medium text-[#0D9488]">{savedNotice}</span>}
        </div>

        <div className="divide-y divide-slate-100">
          <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#0B1220]">Default visibility for new ideas</div>
              <p className="text-xs text-slate-500 mt-0.5">Private ideas remain private by default until you share them.</p>
            </div>
            <select
              value={state.profile.preferences.defaultIdeaVisibility}
              onChange={(e) =>
                updatePref(
                  'defaultIdeaVisibility',
                  e.target.value as 'private' | 'collaborators' | 'public'
                )
              }
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="private">Private (only you)</option>
              <option value="collaborators">Collaborators only</option>
              <option value="public">Public community</option>
            </select>
          </div>

          <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#0B1220]">Preferred collaboration rhythm</div>
              <p className="text-xs text-slate-500 mt-0.5">Used when ordering complementary collaborator suggestions.</p>
            </div>
            <select
              value={state.profile.preferences.collaborationStyle}
              onChange={(e) =>
                updatePref('collaborationStyle', e.target.value as 'async' | 'hybrid' | 'live')
              }
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="async">Asynchronous</option>
              <option value="hybrid">Hybrid</option>
              <option value="live">Live sessions</option>
            </select>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#0B1220]">Discoverable in Human Matching</div>
              <p className="text-xs text-slate-500 mt-0.5">Allow complementary collaborators to view your skill summary.</p>
            </div>
            <input
              type="checkbox"
              checked={state.profile.preferences.discoverableInMatching}
              onChange={(e) => updatePref('discoverableInMatching', e.target.checked)}
              className="w-4 h-4 accent-[#2563EB]"
            />
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#0B1220]">Share city/region only (no street address)</div>
              <p className="text-xs text-slate-500 mt-0.5">Data minimization rule protecting your exact location.</p>
            </div>
            <input
              type="checkbox"
              checked={state.profile.preferences.shareLocationCityOnly}
              onChange={(e) => updatePref('shareLocationCityOnly', e.target.checked)}
              className="w-4 h-4 accent-[#2563EB]"
            />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-600" />
            <h2 className="text-base font-bold text-[#0B1220]">Notifications</h2>
          </div>
          <button
            type="button"
            onClick={markAllRead}
            className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
          >
            Mark all read
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {state.notifications.map((n) => (
            <div key={n.id} className="py-3 flex items-start justify-between gap-4 text-xs">
              <div>
                <div className={`font-semibold ${n.read ? 'text-slate-500' : 'text-[#0B1220]'}`}>{n.title}</div>
                <div className="text-slate-600 mt-0.5">{n.detail}</div>
              </div>
              <span className="font-mono text-slate-400 shrink-0">{n.createdAt.slice(0, 10)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Data Export & Deletion */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h2 className="text-base font-bold text-[#0B1220]">Data Export & Account Deletion</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => exportWorkspaceJson(state)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg"
          >
            <Download className="w-4 h-4" />
            <span>Export Full Workspace JSON</span>
          </button>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account & All Data</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg border border-red-300 bg-red-50">
              <span className="text-xs text-red-900 font-medium px-2">Permanently erase all local workspace data?</span>
              <button
                type="button"
                onClick={onDeleteAccount}
                className="px-3 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-md"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 text-xs text-slate-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Audit Log */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-sm font-bold text-[#0B1220] mb-3">Sensitive Operations Audit Log</h2>
        <div className="divide-y divide-slate-100">
          {state.auditLog.slice(0, 12).map((entry) => (
            <div key={entry.id} className="py-2.5 flex items-start justify-between gap-4 text-xs">
              <div>
                <span className="font-semibold text-[#0B1220]">{entry.action}</span>
                <span className="text-slate-500 ml-2">{entry.detail}</span>
              </div>
              <span className="font-mono text-slate-400 shrink-0">{entry.timestamp.slice(0, 10)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
