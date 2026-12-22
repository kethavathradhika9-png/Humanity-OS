import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { RESOURCES_CATALOG } from '../../data/seedData';
import { safeExternalUrl } from '../../lib/crypto';
import type { ResourceItem, WorkspaceState } from '../../types/humanity';

interface ResourcesModuleProps {
  state: WorkspaceState;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

const RESOURCE_CATEGORIES: ('All' | ResourceItem['category'])[] = [
  'All',
  'Free learning',
  'Open-source software',
  'Public datasets',
  'Developer tools',
  'Research papers',
  'Government schemes',
  'Innovation labs',
  'Community resources',
];

export const ResourcesModule: React.FC<ResourcesModuleProps> = ({ state, onUpdateState }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ResourceItem['category']>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESOURCES_CATALOG.filter((res) => {
      if (category !== 'All' && res.category !== category) return false;
      if (savedOnly && !state.bookmarkedResourceIds.includes(res.id)) return false;
      if (!q) return true;
      return `${res.title} ${res.provider} ${res.summary} ${res.skillsCovered.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, category, savedOnly, state.bookmarkedResourceIds]);

  function toggleBookmark(id: string) {
    onUpdateState((prev) => {
      const exists = prev.bookmarkedResourceIds.includes(id);
      return {
        ...prev,
        bookmarkedResourceIds: exists
          ? prev.bookmarkedResourceIds.filter((x) => x !== id)
          : [...prev.bookmarkedResourceIds, id],
      };
    });
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">Free Public Knowledge & Infrastructure</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
          Resource Discovery
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Genuinely free learning courses, open-source software, public datasets, developer infrastructure, government schemes, and community labs prioritized ahead of paid tools.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search datasets, courses, hardware tools, government schemes..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSavedOnly((s) => !s)}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap ${
              savedOnly
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Bookmarked ({state.bookmarkedResourceIds.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-2 border-t border-slate-100">
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#0B1220] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((res) => {
          const saved = state.bookmarkedResourceIds.includes(res.id);
          return (
            <article key={res.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {res.category} · {res.region} · {res.cost}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(res.id)}
                    aria-label={saved ? 'Remove bookmark' : 'Bookmark resource'}
                    className={`p-1.5 rounded-md ${
                      saved ? 'text-[#2563EB] bg-blue-50' : 'text-slate-400 hover:text-[#0B1220]'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <h2 className="text-base font-bold text-[#0B1220] mt-1">{res.title}</h2>
                <p className="text-xs font-medium text-slate-600 mt-0.5">{res.provider}</p>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{res.summary}</p>
                <p className="text-xs text-slate-500 mt-3">
                  Skills covered: {res.skillsCovered.join(', ')}
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-end">
                <a
                  href={safeExternalUrl(res.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  <span>Open Free Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
