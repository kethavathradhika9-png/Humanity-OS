import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { uid } from '../../lib/crypto';
import type { GlobalProblem, WorkspaceState } from '../../types/humanity';

interface ProblemsModuleProps {
  state: WorkspaceState;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

const PROBLEM_CATEGORIES = [
  'All',
  'Food waste',
  'Water scarcity',
  'Accessibility',
  'Rural education',
  'Healthcare access',
  'Environmental sustainability',
  'Small business challenges',
  'Public infrastructure',
];

export const ProblemsModule: React.FC<ProblemsModuleProps> = ({ state, onUpdateState }) => {
  const [catFilter, setCatFilter] = useState('All');
  const [showSubmit, setShowSubmit] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Food waste');
  const [region, setRegion] = useState('');
  const [urgency, setUrgency] = useState<'Critical' | 'High' | 'Sustained'>('High');
  const [summary, setSummary] = useState('');
  const [constraints, setConstraints] = useState('');
  const [neededSkills, setNeededSkills] = useState('');

  const [proposalDrafts, setProposalDrafts] = useState<Record<string, { approach: string; nextStep: string }>>({});

  const filtered = useMemo(
    () =>
      catFilter === 'All'
        ? state.problems
        : state.problems.filter((p) => p.category === catFilter),
    [state.problems, catFilter]
  );

  function handleSubmitProblem(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    const newProb: GlobalProblem = {
      id: uid('prob'),
      title: title.trim(),
      category,
      submittedBy: state.profile.name,
      region: region.trim() || state.profile.location,
      urgency,
      isDemoEntry: false,
      summary: summary.trim(),
      neededSkills: neededSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      constraints: constraints.trim() || 'Open to low-cost practical approaches.',
      proposals: [],
      createdAt: new Date().toISOString(),
    };
    onUpdateState((prev) => ({
      ...prev,
      problems: [newProb, ...prev.problems],
    }));
    setTitle('');
    setRegion('');
    setSummary('');
    setConstraints('');
    setNeededSkills('');
    setShowSubmit(false);
  }

  function handleSubmitProposal(problemId: string) {
    const draft = proposalDrafts[problemId];
    if (!draft?.approach.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      problems: prev.problems.map((p) =>
        p.id === problemId
          ? {
              ...p,
              proposals: [
                ...p.proposals,
                {
                  id: uid('prop'),
                  author: prev.profile.name,
                  approach: draft.approach.trim(),
                  nextStep: draft.nextStep.trim() || 'Validate constraints with local stakeholders.',
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : p
      ),
    }));
    setProposalDrafts((prev) => ({ ...prev, [problemId]: { approach: '', nextStep: '' } }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">Real-World Challenges · Local & Global Submissions</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
            Global Problem Exchange
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Submit genuine community challenges with honest constraints. Builders propose practical solutions and document implementation steps together.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowSubmit((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showSubmit ? 'Close Form' : 'Submit Problem'}</span>
        </button>
      </div>

      {showSubmit && (
        <form onSubmit={handleSubmitProblem} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0B1220]">Submit a Real-World Problem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Problem title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Concise, specific problem statement"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {PROBLEM_CATEGORIES.slice(1).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Region / Community</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g., Warangal, India"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Urgency</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as 'Critical' | 'High' | 'Sustained')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Sustained">Sustained</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Who experiences this problem, how often, and why do current options fail?"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Key constraints (budget, connectivity, etc.)</label>
              <input
                type="text"
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                placeholder="Must work offline, low-cost..."
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Needed skills (comma-separated)</label>
              <input
                type="text"
                value={neededSkills}
                onChange={(e) => setNeededSkills(e.target.value)}
                placeholder="Hardware, Web Development, Field Research"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
          >
            Publish Problem Entry
          </button>
        </form>
      )}

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {PROBLEM_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              catFilter === c
                ? 'bg-[#0B1220] text-white'
                : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Problem List */}
      <div className="space-y-5">
        {filtered.map((prob) => {
          const draft = proposalDrafts[prob.id] || { approach: '', nextStep: '' };
          return (
            <article key={prob.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <div className="text-xs text-slate-500">
                  {prob.category} · {prob.region} · {prob.urgency} urgency · Submitted by {prob.submittedBy}
                </div>
                <h2 className="text-lg font-bold text-[#0B1220] mt-1">{prob.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{prob.summary}</p>
                <p className="text-xs text-slate-500 mt-3">
                  <strong className="text-slate-700">Constraints:</strong> {prob.constraints}
                </p>
                {prob.neededSkills.length > 0 && (
                  <p className="text-xs text-slate-500 mt-1">
                    <strong className="text-slate-700">Skills needed:</strong> {prob.neededSkills.join(', ')}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="text-xs font-semibold text-slate-700">
                  Proposed Solutions ({prob.proposals.length})
                </div>
                {prob.proposals.map((prop) => (
                  <div key={prop.id} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-slate-200 text-xs space-y-1">
                    <div className="font-semibold text-[#0B1220]">
                      {prop.author} · <span className="font-mono font-normal text-slate-500">{prop.createdAt.slice(0, 10)}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{prop.approach}</p>
                    <p className="text-[#0D9488]">Next step: {prop.nextStep}</p>
                  </div>
                ))}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2">
                  <input
                    type="text"
                    value={draft.approach}
                    onChange={(e) =>
                      setProposalDrafts((prev) => ({
                        ...prev,
                        [prob.id]: { ...draft, approach: e.target.value },
                      }))
                    }
                    placeholder="Propose a realistic solution approach..."
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={draft.nextStep}
                    onChange={(e) =>
                      setProposalDrafts((prev) => ({
                        ...prev,
                        [prob.id]: { ...draft, nextStep: e.target.value },
                      }))
                    }
                    placeholder="First concrete validation step..."
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSubmitProposal(prob.id)}
                    className="px-4 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg"
                  >
                    Add Solution Proposal
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
