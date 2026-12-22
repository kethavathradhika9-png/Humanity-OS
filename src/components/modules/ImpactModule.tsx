import React, { useMemo, useState } from 'react';
import { Plus, ShieldCheck, FileText } from 'lucide-react';
import { uid } from '../../lib/crypto';
import type { ImpactRecord, WorkspaceState } from '../../types/humanity';

interface ImpactModuleProps {
  state: WorkspaceState;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

const CATEGORIES: ImpactRecord['category'][] = [
  'Problems addressed',
  'Projects implemented',
  'People helped',
  'Knowledge contributed',
  'Environmental improvements',
  'Community participation',
];

export const ImpactModule: React.FC<ImpactModuleProps> = ({ state, onUpdateState }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ImpactRecord['category']>('Problems addressed');
  const [metricLabel, setMetricLabel] = useState('');
  const [metricValue, setMetricValue] = useState('1');
  const [unit, setUnit] = useState('items');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [verification, setVerification] = useState<ImpactRecord['verification']>('self-reported');

  const counts = useMemo(() => {
    const selfReported = state.impactRecords.filter((r) => r.verification === 'self-reported').length;
    const verified = state.impactRecords.filter((r) => r.verification === 'independently-verified').length;
    return { total: state.impactRecords.length, selfReported, verified };
  }, [state.impactRecords]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !metricLabel.trim()) return;
    const rec: ImpactRecord = {
      id: uid('imp'),
      title: title.trim(),
      category,
      metricLabel: metricLabel.trim(),
      metricValue: Number(metricValue) || 0,
      unit: unit.trim() || 'units',
      date: new Date().toISOString().slice(0, 10),
      verification,
      evidenceNote: evidenceNote.trim() || 'No external link attached yet.',
    };
    onUpdateState((prev) => ({
      ...prev,
      impactRecords: [rec, ...prev.impactRecords],
    }));
    setTitle('');
    setMetricLabel('');
    setMetricValue('1');
    setEvidenceNote('');
  }

  function toggleVerification(id: string) {
    onUpdateState((prev) => ({
      ...prev,
      impactRecords: prev.impactRecords.map((r) =>
        r.id === id
          ? {
              ...r,
              verification:
                r.verification === 'self-reported' ? 'independently-verified' : 'self-reported',
            }
          : r
      ),
    }));
  }

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">Honest Outcome Ledger</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
          Impact Tracker
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Track measurable real-world outcomes. Humanity OS explicitly distinguishes self-reported records from independently verified outcomes.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Total Logged Outcomes</div>
          <div className="font-mono tabular-nums text-3xl font-semibold text-[#0B1220] mt-1">{counts.total}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Self-Reported Entries</div>
          <div className="font-mono tabular-nums text-3xl font-semibold text-slate-700 mt-1">{counts.selfReported}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Independently Verified Entries</div>
          <div className="font-mono tabular-nums text-3xl font-semibold text-[#0D9488] mt-1">{counts.verified}</div>
        </div>
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B1220]">Log a Measurable Outcome</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Outcome title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Campus evening food rescue trial"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ImpactRecord['category'])}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Metric label</label>
            <input
              type="text"
              required
              value={metricLabel}
              onChange={(e) => setMetricLabel(e.target.value)}
              placeholder="e.g., Meals redirected, Students trained"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Value</label>
            <input
              type="number"
              min={0}
              step="any"
              required
              value={metricValue}
              onChange={(e) => setMetricValue(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Unit</label>
            <input
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="meals, hours, kg"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Evidence note or verification source</label>
            <input
              type="text"
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder="Signed sheet, partner contact, repository PR link, etc."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Verification status</label>
            <select
              value={verification}
              onChange={(e) => setVerification(e.target.value as ImpactRecord['verification'])}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="self-reported">Self-reported</option>
              <option value="independently-verified">Independently verified</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Record Impact Entry</span>
        </button>
      </form>

      {/* Ledger */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-[#0B1220]">Recorded Outcomes Ledger</h2>
        </div>
        {state.impactRecords.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No impact records logged yet. Record your first honest outcome above.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {state.impactRecords.map((rec) => (
              <div key={rec.id} className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500">
                    {rec.category} · <span className="font-mono">{rec.date}</span>
                  </div>
                  <div className="text-sm font-bold text-[#0B1220] mt-0.5">{rec.title}</div>
                  <p className="text-xs text-slate-600 mt-1">{rec.evidenceNote}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-lg font-semibold text-[#0B1220]">
                      {rec.metricValue} {rec.unit}
                    </div>
                    <div className="text-xs text-slate-500">{rec.metricLabel}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleVerification(rec.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border ${
                      rec.verification === 'independently-verified'
                        ? 'border-teal-200 bg-teal-50 text-teal-800'
                        : 'border-slate-300 bg-slate-50 text-slate-700'
                    }`}
                    title="Toggle verification label (local workspace)"
                  >
                    {rec.verification === 'independently-verified' ? (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    <span>{rec.verification === 'independently-verified' ? 'Verified' : 'Self-reported'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
