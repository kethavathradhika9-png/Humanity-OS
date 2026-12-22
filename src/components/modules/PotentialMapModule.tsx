import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { DEMO_COLLABORATORS, OPPORTUNITIES_CATALOG, RESOURCES_CATALOG } from '../../data/seedData';
import { computeComplementaryMatches } from '../../lib/matching';
import { uid } from '../../lib/crypto';
import type { GraphEdge, GraphNode, ModuleId, WorkspaceState } from '../../types/humanity';
import { PotentialGraphCanvas } from '../PotentialGraphCanvas';

interface PotentialMapModuleProps {
  state: WorkspaceState;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
  onNavigate: (module: ModuleId) => void;
}

type ListField =
  | 'skills'
  | 'interests'
  | 'knowledgeAreas'
  | 'experience'
  | 'seekingCapabilities'
  | 'resourcesOffered';

const FIELD_CONFIG: { key: ListField; label: string; placeholder: string; hint: string }[] = [
  {
    key: 'skills',
    label: 'Skills you bring',
    placeholder: 'e.g., Python, UX Design, Public Speaking',
    hint: 'Capabilities you can contribute to a team right now.',
  },
  {
    key: 'seekingCapabilities',
    label: 'Missing capabilities you seek',
    placeholder: 'e.g., Hardware Prototyping, Legal Compliance',
    hint: 'Used directly by the Matching Engine to discover complementary partners.',
  },
  {
    key: 'interests',
    label: 'Interests & problem domains',
    placeholder: 'e.g., Food waste, Rural education, Climate',
    hint: 'Guides Opportunity Radar and Global Problem Exchange relevance.',
  },
  {
    key: 'knowledgeAreas',
    label: 'Knowledge areas',
    placeholder: 'e.g., Embedded systems, Soil science',
    hint: 'Formal study or self-taught topics.',
  },
  {
    key: 'resourcesOffered',
    label: 'Resources you can offer',
    placeholder: 'e.g., Lab bench access, Weekend testing time',
    hint: 'Non-financial assets, tools, or local community access.',
  },
  {
    key: 'experience',
    label: 'Experience & lived context',
    placeholder: 'e.g., Volunteer tutor, Hackathon finalist',
    hint: 'Real experiences that shape your perspective.',
  },
];

export const PotentialMapModule: React.FC<PotentialMapModuleProps> = ({
  state,
  onUpdateState,
  onNavigate,
}) => {
  const [inputs, setInputs] = useState<Record<ListField, string>>({
    skills: '',
    interests: '',
    knowledgeAreas: '',
    experience: '',
    seekingCapabilities: '',
    resourcesOffered: '',
  });
  const [bioDraft, setBioDraft] = useState(state.profile.bio);
  const [roleDraft, setRoleDraft] = useState(state.profile.role);
  const [orgDraft, setOrgDraft] = useState(state.profile.organization);
  const [locationDraft, setLocationDraft] = useState(state.profile.location);
  const [availabilityDraft, setAvailabilityDraft] = useState(state.profile.availabilityHoursPerWeek);
  const [savedBanner, setSavedBanner] = useState(false);

  const [achTitle, setAchTitle] = useState('');
  const [achEvidence, setAchEvidence] = useState('');

  // Build live Human Potential Graph from the user's real state
  const { nodes, edges } = useMemo(() => {
    const gNodes: GraphNode[] = [];
    const gEdges: GraphEdge[] = [];
    const userId = 'me';

    gNodes.push({
      id: userId,
      type: 'person',
      label: state.profile.name,
      summary: `${state.profile.role} · ${state.profile.location}. ${state.profile.bio || 'No bio added yet.'}`,
      isUserOwned: true,
      visibility: state.profile.preferences.discoverableInMatching ? 'public' : 'private',
    });

    state.profile.skills.slice(0, 4).forEach((skill, idx) => {
      const id = `sk_${idx}`;
      gNodes.push({
        id,
        type: 'skill',
        label: skill,
        summary: 'Capability currently listed on your Potential Map.',
        isUserOwned: true,
      });
      gEdges.push({ id: `e_sk_${idx}`, from: userId, to: id, relationship: 'Has skill' });
    });

    state.ideas.slice(0, 3).forEach((idea) => {
      const id = `id_${idea.id}`;
      gNodes.push({
        id,
        type: 'idea',
        label: idea.title,
        summary: idea.description,
        isUserOwned: true,
        visibility: idea.visibility,
      });
      gEdges.push({ id: `e_id_${idea.id}`, from: userId, to: id, relationship: `Created idea (${idea.stage})` });
    });

    state.problems.slice(0, 2).forEach((prob) => {
      const id = `pr_${prob.id}`;
      gNodes.push({
        id,
        type: 'problem',
        label: prob.title,
        summary: prob.summary,
      });
      gEdges.push({ id: `e_pr_${prob.id}`, from: userId, to: id, relationship: `Domain: ${prob.category}` });
    });

    const matches = computeComplementaryMatches(state.profile, DEMO_COLLABORATORS).slice(0, 2);
    matches.forEach((m) => {
      const id = `co_${m.collaborator.id}`;
      gNodes.push({
        id,
        type: 'person',
        label: m.collaborator.name,
        summary: m.explanation,
      });
      gEdges.push({
        id: `e_co_${m.collaborator.id}`,
        from: userId,
        to: id,
        relationship: m.theyFillYourGaps.length > 0 ? `Fills: ${m.theyFillYourGaps[0]}` : 'Complementary match',
        complementary: true,
      });
    });

    const savedResources = RESOURCES_CATALOG.filter((r) => state.bookmarkedResourceIds.includes(r.id)).slice(0, 2);
    (savedResources.length ? savedResources : RESOURCES_CATALOG.slice(0, 1)).forEach((res) => {
      const id = `re_${res.id}`;
      gNodes.push({
        id,
        type: 'resource',
        label: res.title,
        summary: res.summary,
      });
      gEdges.push({ id: `e_re_${res.id}`, from: userId, to: id, relationship: `Free resource (${res.category})` });
    });

    const savedOpps = OPPORTUNITIES_CATALOG.filter((o) => state.savedOpportunityIds.includes(o.id)).slice(0, 2);
    (savedOpps.length ? savedOpps : OPPORTUNITIES_CATALOG.slice(0, 1)).forEach((opp) => {
      const id = `op_${opp.id}`;
      gNodes.push({
        id,
        type: 'opportunity',
        label: opp.title,
        summary: opp.summary,
      });
      gEdges.push({ id: `e_op_${opp.id}`, from: userId, to: id, relationship: `${opp.category} (${opp.mode})` });
    });

    return { nodes: gNodes, edges: gEdges };
  }, [state]);

  function addItem(field: ListField) {
    const val = inputs[field].trim();
    if (!val) return;
    if (state.profile[field].some((x) => x.toLowerCase() === val.toLowerCase())) {
      setInputs((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: [...prev.profile[field], val],
      },
    }));
    setInputs((prev) => ({ ...prev, [field]: '' }));
  }

  function removeItem(field: ListField, value: string) {
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: prev.profile[field].filter((x) => x !== value),
      },
    }));
  }

  function saveProfileMeta(e: React.FormEvent) {
    e.preventDefault();
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        role: roleDraft.trim() || prev.profile.role,
        organization: orgDraft.trim(),
        location: locationDraft.trim() || prev.profile.location,
        bio: bioDraft.trim(),
        availabilityHoursPerWeek: Math.max(0, Math.min(80, Number(availabilityDraft) || 0)),
      },
    }));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  }

  function addAchievement(e: React.FormEvent) {
    e.preventDefault();
    if (!achTitle.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        achievements: [
          {
            id: uid('ach'),
            title: achTitle.trim(),
            date: new Date().toISOString().slice(0, 10),
            verification: 'self-reported',
            evidenceNote: achEvidence.trim() || 'Self-reported milestone',
          },
          ...prev.profile.achievements,
        ],
      },
    }));
    setAchTitle('');
    setAchEvidence('');
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">Human Potential Graph</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
          Potential Map
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Update your capabilities, lived experience, and declared gaps. Changes immediately reshape your live graph and improve complementary collaboration matches.
        </p>
      </div>

      {/* Interactive Live Graph */}
      <PotentialGraphCanvas nodes={nodes} edges={edges} height={460} onNavigate={onNavigate} />

      {/* Profile Basics */}
      <form onSubmit={saveProfileMeta} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-[#0B1220]">Identity & Availability</h2>
          {savedBanner && (
            <span className="text-xs font-medium text-[#0D9488]">Profile updated</span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
            <input
              type="text"
              value={roleDraft}
              onChange={(e) => setRoleDraft(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Institution / Organization</label>
            <input
              type="text"
              value={orgDraft}
              onChange={(e) => setOrgDraft(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">City / Region</label>
            <input
              type="text"
              value={locationDraft}
              onChange={(e) => setLocationDraft(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Weekly availability (hrs)</label>
            <input
              type="number"
              min={0}
              max={80}
              value={availabilityDraft}
              onChange={(e) => setAvailabilityDraft(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Short bio & direction</label>
          <textarea
            rows={2}
            value={bioDraft}
            onChange={(e) => setBioDraft(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            placeholder="Describe what you are learning, building, or trying to solve."
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2 bg-[#0B1220] hover:bg-[#131E35] text-white text-xs font-semibold rounded-lg transition-colors"
        >
          Save Profile Details
        </button>
      </form>

      {/* Capability Editors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FIELD_CONFIG.map((cfg) => (
          <section key={cfg.key} className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-sm font-bold text-[#0B1220]">{cfg.label}</h3>
            <p className="text-xs text-slate-500 mt-1">{cfg.hint}</p>

            <div className="flex gap-2 mt-4">
              <input
                type="text"
                value={inputs[cfg.key]}
                onChange={(e) => setInputs((prev) => ({ ...prev, [cfg.key]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem(cfg.key);
                  }
                }}
                placeholder={cfg.placeholder}
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addItem(cfg.key)}
                className="inline-flex items-center gap-1 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {state.profile[cfg.key].length === 0 ? (
                <p className="text-xs text-slate-400 py-2">Nothing added yet.</p>
              ) : (
                state.profile[cfg.key].map((item) => (
                  <div key={item} className="py-2 flex items-center justify-between gap-2 text-sm">
                    <span className="text-slate-800">{item}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(cfg.key, item)}
                      aria-label={`Remove ${item}`}
                      className="p-1 text-slate-400 hover:text-red-600 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        ))}
      </div>

      {/* Achievements */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-bold text-[#0B1220]">Achievements & Evidence</h2>
        <p className="text-xs text-slate-500 mt-1">
          Self-reported milestones are clearly labeled until independently verified.
        </p>
        <form onSubmit={addAchievement} className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
          <input
            type="text"
            value={achTitle}
            onChange={(e) => setAchTitle(e.target.value)}
            placeholder="Milestone achieved"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
          />
          <input
            type="text"
            value={achEvidence}
            onChange={(e) => setAchEvidence(e.target.value)}
            placeholder="Evidence note or reference"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
          >
            Log Achievement
          </button>
        </form>
        <div className="mt-5 divide-y divide-slate-100">
          {state.profile.achievements.map((a) => (
            <div key={a.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[#0B1220]">{a.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{a.evidenceNote}</p>
              </div>
              <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                {a.date} · {a.verification}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
