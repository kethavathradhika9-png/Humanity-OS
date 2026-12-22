import React, { useState } from 'react';
import { Sparkles, Lock, Users, Globe, AlertCircle, Plus, History } from 'lucide-react';
import { AiClientError, generateIdeaRealityReport, type HealthStatus } from '../../lib/aiClient';
import { uid } from '../../lib/crypto';
import type { IdeaItem, WorkspaceState } from '../../types/humanity';

interface IdeaEngineModuleProps {
  state: WorkspaceState;
  health: HealthStatus | null;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

export const IdeaEngineModule: React.FC<IdeaEngineModuleProps> = ({
  state,
  health,
  onUpdateState,
}) => {
  const [selectedId, setSelectedId] = useState<string>(state.ideas[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [domain, setDomain] = useState('Sustainability');
  const [visibility, setVisibility] = useState<'private' | 'collaborators' | 'public'>(
    state.profile.preferences.defaultIdeaVisibility
  );
  const [versionNote, setVersionNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(state.ideas.length === 0);

  const activeIdea = state.ideas.find((i) => i.id === selectedId) || state.ideas[0] || null;

  function handleCreateIdea(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || description.trim().length < 15) {
      setError('Enter a clear title and describe your idea (at least 15 characters).');
      return;
    }
    setError('');
    const now = new Date().toISOString();
    const newIdea: IdeaItem = {
      id: uid('idea'),
      title: title.trim(),
      description: description.trim(),
      domain,
      stage: 'spark',
      visibility,
      neededSkills: [],
      createdAt: now,
      updatedAt: now,
      versions: [{ version: 1, note: 'Initial concept captured.', timestamp: now }],
    };
    onUpdateState((prev) => ({
      ...prev,
      ideas: [newIdea, ...prev.ideas],
      auditLog: [
        {
          id: uid('aud'),
          action: 'Idea created',
          detail: `"${newIdea.title}" created with ${visibility} visibility.`,
          timestamp: now,
        },
        ...prev.auditLog.slice(0, 49),
      ],
    }));
    setSelectedId(newIdea.id);
    setTitle('');
    setDescription('');
    setShowCreate(false);
  }

  async function handleRunReport(idea: IdeaItem) {
    setError('');
    setLoading(true);
    try {
      const context = `User Role: ${state.profile.role}. Skills: ${state.profile.skills.join(', ')}. Seeking: ${state.profile.seekingCapabilities.join(', ')}. Domain: ${idea.domain}.`;
      const res = await generateIdeaRealityReport({
        title: idea.title,
        description: idea.description,
        context,
      });
      onUpdateState((prev) => ({
        ...prev,
        ideas: prev.ideas.map((item) =>
          item.id === idea.id
            ? {
                ...item,
                stage: item.stage === 'spark' ? 'research' : item.stage,
                updatedAt: res.generatedAt,
                report: res.report,
                reportModel: res.model,
                reportGeneratedAt: res.generatedAt,
                neededSkills: res.report.neededCollaboratorRoles || item.neededSkills,
                versions: [
                  ...item.versions,
                  {
                    version: item.versions.length + 1,
                    note: 'Generated structured Idea Reality Report.',
                    timestamp: res.generatedAt,
                  },
                ],
              }
            : item
        ),
      }));
    } catch (err) {
      setError(err instanceof AiClientError ? err.message : 'Unable to generate Idea Reality Report.');
    } finally {
      setLoading(false);
    }
  }

  function handleAddEvolution(e: React.FormEvent) {
    e.preventDefault();
    if (!activeIdea || !versionNote.trim()) return;
    const now = new Date().toISOString();
    onUpdateState((prev) => ({
      ...prev,
      ideas: prev.ideas.map((item) =>
        item.id === activeIdea.id
          ? {
              ...item,
              updatedAt: now,
              versions: [
                ...item.versions,
                { version: item.versions.length + 1, note: versionNote.trim(), timestamp: now },
              ],
            }
          : item
      ),
    }));
    setVersionNote('');
  }

  function handleVisibilityChange(vis: 'private' | 'collaborators' | 'public') {
    if (!activeIdea) return;
    onUpdateState((prev) => ({
      ...prev,
      ideas: prev.ideas.map((item) => (item.id === activeIdea.id ? { ...item, visibility: vis } : item)),
      auditLog: [
        {
          id: uid('aud'),
          action: 'Idea visibility changed',
          detail: `"${activeIdea.title}" set to ${vis}.`,
          timestamp: new Date().toISOString(),
        },
        ...prev.auditLog.slice(0, 49),
      ],
    }));
  }

  const visIcon = (v: 'private' | 'collaborators' | 'public') =>
    v === 'private' ? <Lock className="w-3.5 h-3.5" /> : v === 'collaborators' ? <Users className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Idea Workspace · {health?.ai.configured ? 'Live Gemini analysis enabled' : 'AI key required for report generation'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
            Idea to Reality Engine
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Private ideas stay private by default. Generate rigorous Idea Reality Reports that clearly separate testable assumptions from established facts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showCreate ? 'Close Form' : 'New Idea'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateIdea} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0B1220]">Capture a New Idea</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Idea title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Offline-first maternal appointment reminder network"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Problem domain</label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option>Food waste</option>
                <option>Water scarcity</option>
                <option>Accessibility</option>
                <option>Rural education</option>
                <option>Healthcare access</option>
                <option>Sustainability</option>
                <option>Public infrastructure</option>
                <option>Small business challenges</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Describe your idea</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the problem you noticed, who experiences it, how your solution might work, and what constraints you face..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 font-medium">Visibility:</span>
              {(['private', 'collaborators', 'public'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVisibility(v)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md border text-xs capitalize transition-colors ${
                    visibility === v
                      ? 'bg-[#0B1220] text-white border-[#0B1220]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {visIcon(v)}
                  <span>{v}</span>
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
            >
              Save Idea
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm text-amber-900 flex items-start gap-2.5" role="alert">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {state.ideas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">No ideas saved yet. Capture your first idea above to build a structured Reality Report.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Idea List */}
          <div className="lg:col-span-4 space-y-2.5">
            {state.ideas.map((idea) => {
              const selected = activeIdea?.id === idea.id;
              return (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => setSelectedId(idea.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    selected
                      ? 'bg-white border-[#2563EB]'
                      : 'bg-white/70 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span>{idea.domain} · {idea.stage}</span>
                    <span className="inline-flex items-center gap-1 capitalize">
                      {visIcon(idea.visibility)}
                      {idea.visibility}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0B1220] leading-snug">{idea.title}</div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    {idea.report ? 'Reality Report generated' : 'Report not generated yet'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Idea Workspace */}
          {activeIdea && (
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="max-w-xl">
                    <p className="text-xs text-slate-500">
                      {activeIdea.domain} · Stage: {activeIdea.stage} · v{activeIdea.versions.length}
                    </p>
                    <h2 className="text-xl font-bold text-[#0B1220] mt-1">{activeIdea.title}</h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{activeIdea.description}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleRunReport(activeIdea)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{loading ? 'Analyzing...' : activeIdea.report ? 'Regenerate Reality Report' : 'Generate Reality Report'}</span>
                    </button>
                    <select
                      value={activeIdea.visibility}
                      onChange={(e) => handleVisibilityChange(e.target.value as 'private' | 'collaborators' | 'public')}
                      aria-label="Idea visibility"
                      className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
                    >
                      <option value="private">Visibility: Private</option>
                      <option value="collaborators">Visibility: Collaborators</option>
                      <option value="public">Visibility: Public</option>
                    </select>
                  </div>
                </div>

                {activeIdea.report ? (
                  <div className="mt-6 space-y-6">
                    <div className="text-xs text-slate-500">
                      Structured Idea Reality Report · Generated via {activeIdea.reportModel || 'Gemini'} ·{' '}
                      {activeIdea.reportGeneratedAt?.slice(0, 10)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">01. Idea Understanding</h3>
                        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{activeIdea.report.ideaUnderstanding}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">02. Core Problem</h3>
                        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{activeIdea.report.problemStatement}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">03. Target Audience</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc list-inside">
                          {activeIdea.report.targetAudience.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">04. Existing Alternatives</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc list-inside">
                          {activeIdea.report.existingAlternatives.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-slate-100">
                      <h3 className="text-sm font-bold text-[#0B1220] mb-3">05. Feasibility Evaluation</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                          <div className="text-xs font-semibold text-slate-700 mb-1">Technical</div>
                          <p className="text-xs text-slate-600 leading-relaxed">{activeIdea.report.feasibilityAssessment.technical}</p>
                        </div>
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                          <div className="text-xs font-semibold text-slate-700 mb-1">Financial</div>
                          <p className="text-xs text-slate-600 leading-relaxed">{activeIdea.report.feasibilityAssessment.financial}</p>
                        </div>
                        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                          <div className="text-xs font-semibold text-slate-700 mb-1">Social Adoption</div>
                          <p className="text-xs text-slate-600 leading-relaxed">{activeIdea.report.feasibilityAssessment.social}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">06. Missing Resources</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc list-inside">
                          {activeIdea.report.missingResources.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">07. Suggested First Prototype</h3>
                        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{activeIdea.report.suggestedPrototype}</p>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-slate-100">
                      <h3 className="text-sm font-bold text-[#0B1220] mb-3">08. Implementation Roadmap</h3>
                      <div className="space-y-3">
                        {activeIdea.report.implementationRoadmap.map((phase, i) => (
                          <div key={i} className="p-4 rounded-lg border border-slate-200">
                            <div className="flex items-center justify-between text-sm font-semibold text-[#0B1220]">
                              <span>{phase.phase}</span>
                              <span className="font-mono text-xs text-slate-500">{phase.timeframe}</span>
                            </div>
                            <ul className="mt-2 space-y-1 text-xs text-slate-600 list-disc list-inside">
                              {phase.actions.map((a, idx) => <li key={idx}>{a}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">09. Collaborators Needed</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc list-inside">
                          {activeIdea.report.neededCollaboratorRoles.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1220]">10. Measurable Success Criteria</h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc list-inside">
                          {activeIdea.report.successCriteria.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* Explicit separation: Assumptions vs Verified Context */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-5 border-t border-slate-200">
                      <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/70">
                        <h4 className="text-xs font-bold text-amber-900">Assumptions Requiring Validation</h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-amber-900/90 list-disc list-inside">
                          {activeIdea.report.keyAssumptionsToTest.map((a, i) => <li key={i}>{a}</li>)}
                        </ul>
                      </div>
                      <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/60">
                        <h4 className="text-xs font-bold text-teal-900">Grounded / Established Context</h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-teal-900/90 list-disc list-inside">
                          {activeIdea.report.verifiedContextNotes.map((v, i) => <li key={i}>{v}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 p-6 rounded-lg bg-[#FAF9F6] border border-slate-200 text-sm text-slate-600">
                    Click <strong>Generate Reality Report</strong> to evaluate problem clarity, alternatives, feasibility, missing resources, prototype scope, roadmap, collaborator roles, and assumptions using server-side Gemini AI.
                  </div>
                )}
              </div>

              {/* Idea Evolution Log */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <History className="w-4 h-4 text-slate-600" />
                  <h3 className="text-sm font-bold text-[#0B1220]">Idea Evolution History</h3>
                </div>
                <form onSubmit={handleAddEvolution} className="flex gap-2.5 mb-4">
                  <input
                    type="text"
                    value={versionNote}
                    onChange={(e) => setVersionNote(e.target.value)}
                    placeholder="Record a pivot, field learning, or revision..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#0B1220] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
                  >
                    Log Revision
                  </button>
                </form>
                <div className="divide-y divide-slate-100">
                  {[...activeIdea.versions].reverse().map((v) => (
                    <div key={v.version} className="py-2.5 flex items-start justify-between gap-4 text-xs">
                      <span className="text-slate-700">
                        <strong className="font-mono mr-2">v{v.version}</strong>
                        {v.note}
                      </span>
                      <span className="font-mono text-slate-400 shrink-0">{v.timestamp.slice(0, 10)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
