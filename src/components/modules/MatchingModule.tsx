import React, { useMemo, useState } from 'react';
import { Send, Check, X, MessageSquare } from 'lucide-react';
import { DEMO_COLLABORATORS } from '../../data/seedData';
import { computeComplementaryMatches } from '../../lib/matching';
import { uid } from '../../lib/crypto';
import type { WorkspaceState } from '../../types/humanity';

interface MatchingModuleProps {
  state: WorkspaceState;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

export const MatchingModule: React.FC<MatchingModuleProps> = ({ state, onUpdateState }) => {
  const [domainFilter, setDomainFilter] = useState('All');
  const [inviteTargetId, setInviteTargetId] = useState<string | null>(null);
  const [inviteProject, setInviteProject] = useState(state.projects[0]?.title || 'New Joint Initiative');
  const [inviteMessage, setInviteMessage] = useState('');
  const [threadInputs, setThreadInputs] = useState<Record<string, string>>({});

  const matches = useMemo(
    () => computeComplementaryMatches(state.profile, DEMO_COLLABORATORS),
    [state.profile]
  );

  const domains = useMemo(() => {
    const set = new Set<string>();
    DEMO_COLLABORATORS.forEach((c) => c.domains.forEach((d) => set.add(d)));
    return ['All', ...Array.from(set)];
  }, []);

  const filteredMatches = useMemo(
    () =>
      domainFilter === 'All'
        ? matches
        : matches.filter((m) => m.collaborator.domains.includes(domainFilter)),
    [matches, domainFilter]
  );

  function sendInvitation(collaboratorId: string, collaboratorName: string) {
    const msg = inviteMessage.trim() || 'I noticed our capabilities complement each other and would love to explore a small practical collaboration.';
    const now = new Date().toISOString();
    onUpdateState((prev) => ({
      ...prev,
      invites: [
        {
          id: uid('inv'),
          collaboratorId,
          collaboratorName,
          projectTitle: inviteProject.trim() || 'Joint Initiative',
          message: msg,
          direction: 'sent',
          status: 'pending',
          createdAt: now,
          messages: [{ id: uid('m'), sender: prev.profile.name, text: msg, timestamp: now }],
        },
        ...prev.invites,
      ],
      notifications: [
        {
          id: uid('n'),
          title: `Invitation sent to ${collaboratorName}`,
          detail: `Project: ${inviteProject}`,
          createdAt: now,
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    setInviteTargetId(null);
    setInviteMessage('');
  }

  function updateInviteStatus(inviteId: string, status: 'accepted' | 'declined') {
    onUpdateState((prev) => ({
      ...prev,
      invites: prev.invites.map((inv) => (inv.id === inviteId ? { ...inv, status } : inv)),
      projects:
        status === 'accepted'
          ? prev.projects.map((p) => {
              const target = prev.invites.find((i) => i.id === inviteId);
              if (target && p.title === target.projectTitle && !p.teamMembers.includes(target.collaboratorName)) {
                return { ...p, teamMembers: [...p.teamMembers, target.collaboratorName] };
              }
              return p;
            })
          : prev.projects,
    }));
  }

  function sendThreadMessage(inviteId: string) {
    const text = (threadInputs[inviteId] || '').trim();
    if (!text) return;
    onUpdateState((prev) => ({
      ...prev,
      invites: prev.invites.map((inv) =>
        inv.id === inviteId
          ? {
              ...inv,
              messages: [
                ...inv.messages,
                { id: uid('m'), sender: prev.profile.name, text, timestamp: new Date().toISOString() },
              ],
            }
          : inv
      ),
    }));
    setThreadInputs((prev) => ({ ...prev, [inviteId]: '' }));
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">Complementary Capability Discovery · Demonstration Profiles</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
          Human Matching Engine
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Rather than recommending people identical to you, this engine prioritizes collaborators who bring the exact capabilities you listed as missing — while needing what you already offer.
        </p>
      </div>

      {/* Domain filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {domains.map((dom) => (
          <button
            key={dom}
            type="button"
            onClick={() => setDomainFilter(dom)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
              domainFilter === dom
                ? 'bg-[#0B1220] text-white'
                : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {dom}
          </button>
        ))}
      </div>

      {/* Match Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredMatches.map(({ collaborator: c, theyFillYourGaps, youFillTheirGaps, sharedDomains, explanation }) => {
          const alreadyInvited = state.invites.some((i) => i.collaboratorId === c.id);
          const isOpen = inviteTargetId === c.id;
          return (
            <article key={c.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-500">
                  {c.location} · {c.availability} · {c.collaborationPreference}
                </div>
                <h2 className="text-lg font-bold text-[#0B1220] mt-1">{c.name}</h2>
                <p className="text-xs font-medium text-slate-600">{c.role} · {c.organization}</p>

                <p className="mt-3 text-sm text-slate-700 leading-relaxed">{explanation}</p>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-[#0D9488] mb-1">Capabilities they contribute</div>
                    <p className="text-slate-700 leading-relaxed">{c.skills.join(', ')}</p>
                    {theyFillYourGaps.length > 0 && (
                      <p className="mt-1 text-[#0D9488] font-medium">Directly fills: {theyFillYourGaps.join(', ')}</p>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-[#2563EB] mb-1">What they are seeking</div>
                    <p className="text-slate-700 leading-relaxed">{c.seekingSkills.join(', ')}</p>
                    {youFillTheirGaps.length > 0 && (
                      <p className="mt-1 text-[#2563EB] font-medium">You offer: {youFillTheirGaps.join(', ')}</p>
                    )}
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500">
                  Resources offered: {c.resourcesOffered.join(' · ')}
                  {sharedDomains.length > 0 && ` · Shared focus: ${sharedDomains.join(', ')}`}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                {isOpen ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={inviteProject}
                      onChange={(e) => setInviteProject(e.target.value)}
                      placeholder="Project or problem title"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={inviteMessage}
                      onChange={(e) => setInviteMessage(e.target.value)}
                      placeholder="Explain briefly why your capabilities complement each other..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => sendInvitation(c.id, c.name)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Invitation</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setInviteTargetId(null)}
                        className="px-3 py-2 text-xs text-slate-600 hover:text-[#0B1220]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={alreadyInvited}
                    onClick={() => setInviteTargetId(c.id)}
                    className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors ${
                      alreadyInvited
                        ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                        : 'bg-[#0B1220] hover:bg-[#131E35] text-white'
                    }`}
                  >
                    {alreadyInvited ? 'Invitation Sent — Manage Below' : 'Invite to Collaborate'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Invitations & Project-Specific Communication */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-4 h-4 text-slate-600" />
          <h2 className="text-base font-bold text-[#0B1220]">Active Collaborations & Invitations</h2>
        </div>
        {state.invites.length === 0 ? (
          <p className="text-sm text-slate-500">
            No collaboration invitations yet. Invite a complementary profile above to start a project thread.
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {state.invites.map((inv) => (
              <div key={inv.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#0B1220]">{inv.collaboratorName}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Project: {inv.projectTitle} · Status: {inv.status}
                    </div>
                  </div>
                  {inv.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateInviteStatus(inv.id, 'accepted')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0D9488] text-white text-xs font-semibold rounded-md"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Simulate Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateInviteStatus(inv.id, 'declined')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-slate-700 text-xs font-medium rounded-md"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-[#FAF9F6] border border-slate-200 rounded-lg p-3.5 space-y-2.5">
                  {inv.messages.map((msg) => (
                    <div key={msg.id} className="text-xs">
                      <span className="font-semibold text-[#0B1220]">{msg.sender}</span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="font-mono text-slate-400">{msg.timestamp.slice(0, 10)}</span>
                      <p className="text-slate-700 mt-0.5">{msg.text}</p>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-2 border-t border-slate-200">
                    <input
                      type="text"
                      value={threadInputs[inv.id] || ''}
                      onChange={(e) => setThreadInputs((p) => ({ ...p, [inv.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          sendThreadMessage(inv.id);
                        }
                      }}
                      placeholder="Write a project update or question..."
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => sendThreadMessage(inv.id)}
                      className="px-3 py-1.5 bg-[#0B1220] text-white text-xs font-semibold rounded-md"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
