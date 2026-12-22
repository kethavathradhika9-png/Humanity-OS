import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { OPPORTUNITIES_CATALOG } from '../../data/seedData';
import { safeExternalUrl } from '../../lib/crypto';
import type { OpportunityCategory, WorkspaceState } from '../../types/humanity';

interface OpportunityRadarModuleProps {
  state: WorkspaceState;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Internships',
  'Scholarships',
  'Research',
  'Hackathons',
  'Fellowships',
  'Grants',
  'Volunteering',
  'Open-source',
  'Startup programs',
  'Competitions',
  'Mentorship',
  'Social innovation',
];

export const OpportunityRadarModule: React.FC<OpportunityRadarModuleProps> = ({
  state,
  onUpdateState,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [modeFilter, setModeFilter] = useState<'All' | 'Remote' | 'Offline' | 'Hybrid'>('All');
  const [expFilter, setExpFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels'>('All');
  const [locationFilter, setLocationFilter] = useState<'All' | 'Global' | 'India'>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OPPORTUNITIES_CATALOG.filter((opp) => {
      if (category !== 'All' && opp.category !== category) return false;
      if (modeFilter !== 'All' && opp.mode !== modeFilter) return false;
      if (expFilter !== 'All' && opp.experienceLevel !== expFilter) return false;
      if (locationFilter !== 'All' && !opp.location.includes(locationFilter)) return false;
      if (savedOnly && !state.savedOpportunityIds.includes(opp.id)) return false;
      if (!q) return true;
      return `${opp.title} ${opp.organization} ${opp.summary} ${opp.skills.join(' ')} ${opp.eligibility}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, category, modeFilter, expFilter, locationFilter, savedOnly, state.savedOpportunityIds]);

  function toggleSave(id: string) {
    onUpdateState((prev) => {
      const exists = prev.savedOpportunityIds.includes(id);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((x) => x !== id)
          : [...prev.savedOpportunityIds, id],
      };
    });
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">Official Program Directory · No Paid Placements</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
          Opportunity Radar
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Every listing links directly to its official public organization portal. Deadlines are never fabricated — always confirm exact cohort dates on the official source page.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, skills, eligibility..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as 'All' | 'Remote' | 'Offline' | 'Hybrid')}
            aria-label="Filter by work mode"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="All">All modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Offline">Offline</option>
          </select>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value as 'All' | 'Global' | 'India')}
            aria-label="Filter by location"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="All">All regions</option>
            <option value="Global">Global</option>
            <option value="India">India</option>
          </select>
          <select
            value={expFilter}
            onChange={(e) =>
              setExpFilter(e.target.value as 'All' | 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels')
            }
            aria-label="Filter by experience level"
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="All">All experience</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="All levels">Open to all</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-[#0B1220] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1220]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSavedOnly((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 ${
              savedOnly
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({state.savedOpportunityIds.length})</span>
          </button>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">No opportunities match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setModeFilter('All');
              setLocationFilter('All');
              setExpFilter('All');
              setSavedOnly(false);
            }}
            className="mt-3 text-xs font-semibold text-[#2563EB]"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const isSaved = state.savedOpportunityIds.includes(opp.id);
            return (
              <article
                key={opp.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-500">
                      {opp.category} · {opp.mode} · {opp.location}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSave(opp.id)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                      className={`p-1.5 rounded-md transition-colors shrink-0 ${
                        isSaved ? 'text-[#2563EB] bg-blue-50' : 'text-slate-400 hover:text-[#0B1220]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <h2 className="text-lg font-bold text-[#0B1220] mt-1">{opp.title}</h2>
                  <p className="text-xs font-medium text-slate-600 mt-0.5">{opp.organization}</p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{opp.summary}</p>

                  <dl className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 shrink-0">Eligibility</dt>
                      <dd className="text-slate-800 text-right">{opp.eligibility}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 shrink-0">Funding</dt>
                      <dd className="text-slate-800 text-right">{opp.funding}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 shrink-0">Cycle / Deadline</dt>
                      <dd className="text-slate-800 text-right">{opp.deadlineNote}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 shrink-0">Skills</dt>
                      <dd className="text-slate-800 text-right">{opp.skills.join(', ')}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#0D9488] font-medium">{opp.verificationStatus}</span>
                  <a
                    href={safeExternalUrl(opp.sourceUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
                  >
                    <span>Official Source</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
