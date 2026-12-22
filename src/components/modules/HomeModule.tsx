import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Plus, Sparkles, AlertCircle } from 'lucide-react';
import { DEMO_COLLABORATORS, OPPORTUNITIES_CATALOG } from '../../data/seedData';
import { generatePotentialInsights, AiClientError, type HealthStatus } from '../../lib/aiClient';
import { computeComplementaryMatches, computePotentialReadiness } from '../../lib/matching';
import { buildUserContextSummary } from '../../lib/storage';
import { uid } from '../../lib/crypto';
import type { ModuleId, WorkspaceState } from '../../types/humanity';

interface HomeModuleProps {
  state: WorkspaceState;
  health: HealthStatus | null;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
  onNavigate: (module: ModuleId) => void;
}

export const HomeModule: React.FC<HomeModuleProps> = ({
  state,
  health,
  onUpdateState,
  onNavigate,
}) => {
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState('Social innovation');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiInsights, setAiInsights] = useState<{
    insights: { title: string; detail: string; graphLink: string }[];
    missingCapabilities: string[];
    recommendedCollaboratorTypes: string[];
  } | null>(null);

  const readiness = useMemo(
    () =>
      computePotentialReadiness(
        state.profile,
        state.ideas.length,
        state.projects.length,
        state.impactRecords.length
      ),
    [state.profile, state.ideas.length, state.projects.length, state.impactRecords.length]
  );

  const topMatches = useMemo(
    () => computeComplementaryMatches(state.profile, DEMO_COLLABORATORS).slice(0, 3),
    [state.profile]
  );

  const pendingTasks = useMemo(
    () =>
      state.projects.flatMap((p) =>
        p.tasks
          .filter((t) => t.status !== 'done')
          .map((t) => ({ ...t, projectTitle: p.title, projectId: p.id }))
      ),
    [state.projects]
  );

  const recommendedOpps = useMemo(() => {
    const terms = [...state.profile.interests, ...state.profile.skills].map((s) => s.toLowerCase());
    if (terms.length === 0) return OPPORTUNITIES_CATALOG.slice(0, 3);
    const scored = OPPORTUNITIES_CATALOG.map((opp) => {
      const hay = `${opp.title} ${opp.category} ${opp.summary} ${opp.skills.join(' ')}`.toLowerCase();
      const hits = terms.filter((t) => hay.includes(t.split(' ')[0])).length;
      return { opp, hits };
    }).sort((a, b) => b.hits - a.hits);
    return scored.slice(0, 3).map((s) => s.opp);
  }, [state.profile.interests, state.profile.skills]);

  function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();
    const title = goalTitle.trim();
    if (!title) return;
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        goals: [
          {
            id: uid('goal'),
            title,
            category: goalCategory,
            targetDate: new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10),
            progress: 0,
            notes: '',
          },
          ...prev.profile.goals,
        ],
      },
    }));
    setGoalTitle('');
  }

  function handleGoalProgress(goalId: string, progress: number) {
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        goals: prev.profile.goals.map((g) => (g.id === goalId ? { ...g, progress } : g)),
      },
    }));
  }

  async function handleGenerateInsights() {
    setAiError('');
    setAiLoading(true);
    try {
      const res = await generatePotentialInsights({
        profileSummary: buildUserContextSummary(state),
        focus: state.profile.interests.join(', ') || 'First measurable outcome',
      });
      setAiInsights(res.analysis);
    } catch (err) {
      setAiError(
        err instanceof AiClientError ? err.message : 'Unable to reach AI insights right now.'
      );
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Humanity Home · {state.profile.isGuest ? 'Demo workspace (local)' : 'Private local workspace'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
            Welcome, {state.profile.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            {state.profile.role}
            {state.profile.organization ? ` · ${state.profile.organization}` : ''}
            {state.profile.location ? ` · ${state.profile.location}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('idea-engine')}
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Develop an Idea
          </button>
          <button
            type="button"
            onClick={() => onNavigate('potential-map')}
            className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1220] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Open Potential Map
          </button>
        </div>
      </div>

      {/* Transparent Pathway Readiness (never ranks human worth) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-[#0B1220]">Pathway Readiness Profile</h2>
            <p className="text-xs text-slate-500 mt-1">
              Measures workspace clarity only — never human worth, intelligence, or talent.
            </p>
          </div>
          <div className="flex items-baseline gap-2 shrink-0">
            <span className="font-mono tabular-nums text-3xl font-semibold text-[#0B1220]">
              {readiness.score}
            </span>
            <span className="font-mono text-xs text-slate-500">/ 100 criteria met</span>
          </div>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden my-5">
          <div
            className="h-full bg-[#2563EB] transition-all duration-300"
            style={{ width: `${readiness.score}%` }}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          {readiness.criteria.map((c) => (
            <div key={c.label} className="flex items-start gap-2.5 text-sm">
              {c.met ? (
                <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-medium text-[#0B1220] text-xs">{c.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {c.detail} · <span className="font-mono tabular-nums">{c.points}/{c.maxPoints}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Current Goals & Pending Actions */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-bold text-[#0B1220]">Current Goals</h2>
              <span className="font-mono tabular-nums text-xs text-slate-500">
                {state.profile.goals.length} tracked
              </span>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col sm:flex-row gap-2.5 mb-5">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Add a concrete measurable goal..."
                className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
              <select
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value)}
                aria-label="Goal category"
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-700"
              >
                <option>Social innovation</option>
                <option>Skill building</option>
                <option>Open-source</option>
                <option>Research</option>
                <option>Project pilot</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Goal</span>
              </button>
            </form>

            {state.profile.goals.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 border-t border-slate-100">
                No goals added yet. Start with one realistic outcome for the next 30 days.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border-t border-slate-100">
                {state.profile.goals.map((g) => (
                  <div key={g.id} className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#0B1220]">{g.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {g.category} · Target {g.targetDate}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#2563EB] shrink-0">
                        {g.progress}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={g.progress}
                      onChange={(e) => handleGoalProgress(g.id, Number(e.target.value))}
                      aria-label={`Progress for ${g.title}`}
                      className="w-full mt-2.5 accent-[#2563EB]"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Pending Actions */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-bold text-[#0B1220]">Pending Execution Actions</h2>
              <button
                type="button"
                onClick={() => onNavigate('execution')}
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                Open Execution Engine →
              </button>
            </div>
            {pendingTasks.length === 0 ? (
              <p className="text-sm text-slate-500">
                No open tasks. Create a project or generate a plan in the Execution Engine.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingTasks.slice(0, 5).map((t) => (
                  <div key={t.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#0B1220]">{t.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t.projectTitle} · {t.priority} priority · Due {t.dueDate}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
                      {t.estimatedHours}h
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* AI Graph Insights */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-base font-bold text-[#0B1220]">Graph Intelligence Insights</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {health?.ai.configured
                    ? 'Powered live by Google Gemini (server-side).'
                    : 'Live AI key not detected on server — configure GEMINI_API_KEY in Secrets to enable live insights.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateInsights}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B1220] hover:bg-[#131E35] disabled:opacity-60 text-white text-xs font-semibold rounded-lg whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiLoading ? 'Analyzing...' : 'Analyze My Graph'}</span>
              </button>
            </div>

            {aiError && (
              <div className="mt-3 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{aiError}</span>
              </div>
            )}

            {aiInsights ? (
              <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                {aiInsights.insights.map((ins, i) => (
                  <div key={i} className="pb-3 border-b border-slate-100 last:border-0">
                    <div className="text-sm font-semibold text-[#0B1220]">{ins.title}</div>
                    <p className="text-sm text-slate-600 mt-1">{ins.detail}</p>
                    <p className="text-xs text-[#0D9488] mt-1">Graph link: {ins.graphLink}</p>
                  </div>
                ))}
                {aiInsights.missingCapabilities.length > 0 && (
                  <div className="pt-2">
                    <div className="text-xs font-semibold text-slate-700 mb-1">Missing capabilities identified</div>
                    <p className="text-xs text-slate-600">{aiInsights.missingCapabilities.join(' · ')}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500 mt-2">
                Run a real-time analysis to uncover complementary capabilities, missing resources, and concrete graph connections from your profile.
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Collaborators, Opportunities, Achievements */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-[#0B1220]">Suggested Collaborators</h2>
              <button
                type="button"
                onClick={() => onNavigate('matching')}
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                View all →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {topMatches.map((m) => (
                <div key={m.collaborator.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="text-sm font-semibold text-[#0B1220]">{m.collaborator.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {m.collaborator.role} · {m.collaborator.location}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{m.explanation}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-[#0B1220]">Recommended Opportunities</h2>
              <button
                type="button"
                onClick={() => onNavigate('opportunity-radar')}
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                Radar →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recommendedOpps.map((o) => (
                <div key={o.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="text-sm font-semibold text-[#0B1220]">{o.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {o.category} · {o.mode} · {o.organization}
                  </div>
                  <p className="text-xs text-[#0D9488] mt-1">{o.verificationStatus}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-[#0B1220]">Recent Achievements</h2>
              <button
                type="button"
                onClick={() => onNavigate('impact')}
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                Impact →
              </button>
            </div>
            {state.profile.achievements.length === 0 ? (
              <p className="text-sm text-slate-500">
                Document your first real-world milestone inside the Impact Tracker or Potential Map.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {state.profile.achievements.slice(0, 4).map((a) => (
                  <div key={a.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-[#0B1220]">{a.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {a.date} · {a.verification}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => onNavigate('companion')}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-semibold text-[#0B1220] transition-colors"
            >
              <span>Ask Humanity AI Companion</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
