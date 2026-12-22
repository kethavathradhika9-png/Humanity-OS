import React, { useState } from 'react';
import { Sparkles, AlertCircle, History } from 'lucide-react';
import { AiClientError, runHumanityLab, type HealthStatus } from '../../lib/aiClient';
import { buildUserContextSummary } from '../../lib/storage';
import { uid } from '../../lib/crypto';
import type { LabAnalysisRecord, WorkspaceState } from '../../types/humanity';

interface LabModuleProps {
  state: WorkspaceState;
  health: HealthStatus | null;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

const LAB_TOOLS = [
  {
    id: 'what_if',
    title: '01. What If Engine',
    summary: 'Explore radically different approaches to solving the same problem and compare trade-offs.',
    placeholder: 'Describe a problem and your current approach so we can generate 3 alternative paths...',
  },
  {
    id: 'missing_piece',
    title: '02. Missing Piece Detector',
    summary: 'Pinpoint exact missing resources, skills, data, or connections blocking progress right now.',
    placeholder: 'Describe where your project or goal is currently stuck...',
  },
  {
    id: 'collective_intel',
    title: '03. Collective Intelligence',
    summary: 'Design how diverse contributors can combine small modular inputs on a complex challenge.',
    placeholder: 'Describe a complex community or global challenge needing multiple disciplines...',
  },
  {
    id: 'idea_evolution',
    title: '04. Idea Evolution',
    summary: 'Map v1 field test, v2 community pilot, and v3 open-model iterations with pivot triggers.',
    placeholder: 'Paste your current idea and any feedback you have heard so far...',
  },
  {
    id: 'opportunity_gap',
    title: '05. Opportunity Gap Analyzer',
    summary: 'Diagnose preparation and access barriers blocking target fellowships, roles, or grants.',
    placeholder: 'Name the types of opportunities you want to reach and your current background...',
  },
  {
    id: 'first_result',
    title: '06. First Result Accelerator',
    summary: 'Build a realistic 7-day plan for beginners to achieve their first measurable outcome.',
    placeholder: 'What topic or problem do you want your first tangible result in this week?',
  },
  {
    id: 'challenge_room',
    title: '07. Global Challenge Rooms',
    summary: 'Structure a collaborative sprint brief, open research questions, and contributor roles.',
    placeholder: 'Name a global or regional challenge to frame as a collaborative room...',
  },
  {
    id: 'feasibility',
    title: '08. Solution Feasibility Analyzer',
    summary: 'Examine technical, financial, social adoption, ethical, and maintenance realities.',
    placeholder: 'Describe the solution you want stress-tested for practical feasibility...',
  },
  {
    id: 'resource_bridge',
    title: '09. Resource Bridge',
    summary: 'Replace missing paid resources with genuinely free, open-source, public, or lab alternatives.',
    placeholder: 'List the exact resources, software, hardware, or data you currently lack...',
  },
  {
    id: 'impact_prediction',
    title: '10. Impact Prediction',
    summary: 'Estimate conservative to high-adoption outcomes using explicit, transparent assumptions.',
    placeholder: 'Describe your proposed pilot, population, and timeframe (results are always estimates)...',
  },
];

export const LabModule: React.FC<LabModuleProps> = ({ state, health, onUpdateState }) => {
  const [activeToolId, setActiveToolId] = useState(LAB_TOOLS[0].id);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentResult, setCurrentResult] = useState<LabAnalysisRecord | null>(
    state.labHistory[0] || null
  );

  const activeTool = LAB_TOOLS.find((t) => t.id === activeToolId) || LAB_TOOLS[0];

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim().length < 10) {
      setError('Please enter at least 10 characters describing your scenario.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await runHumanityLab({
        toolId: activeTool.id,
        input: input.trim(),
        profileContext: buildUserContextSummary(state),
      });
      const rec: LabAnalysisRecord = {
        id: uid('lab'),
        toolId: activeTool.id,
        toolTitle: activeTool.title,
        input: input.trim(),
        headline: res.result.headline,
        executiveSummary: res.result.executiveSummary,
        sections: res.result.sections || [],
        assumptionsAndLimits: res.result.assumptionsAndLimits || [],
        recommendedNextStep: res.result.recommendedNextStep,
        createdAt: res.generatedAt,
      };
      setCurrentResult(rec);
      onUpdateState((prev) => ({
        ...prev,
        labHistory: [rec, ...prev.labHistory.slice(0, 29)],
      }));
    } catch (err) {
      setError(err instanceof AiClientError ? err.message : 'Humanity Lab request failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">
          Advanced Innovation Lab · {health?.ai.configured ? 'Live Gemini reasoning enabled' : 'Configure GEMINI_API_KEY in Secrets to run live analyses'}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
          Humanity Lab
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Ten structured problem-solving instruments designed to stress-test assumptions, detect missing pieces, bridge free resources, and accelerate first real-world outcomes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 10 Lab Instruments Navigation */}
        <div className="lg:col-span-4 space-y-2">
          {LAB_TOOLS.map((tool) => {
            const active = tool.id === activeToolId;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveToolId(tool.id);
                  setError('');
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#0B1220] text-white border-[#0B1220]'
                    : 'bg-white text-[#0B1220] border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="text-sm font-semibold">{tool.title}</div>
                <div className={`text-xs mt-1 leading-relaxed ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {tool.summary}
                </div>
              </button>
            );
          })}
        </div>

        {/* Workspace Panel */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleRun} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#0B1220]">{activeTool.title}</h2>
              <p className="text-sm text-slate-600 mt-1">{activeTool.summary}</p>
            </div>
            <textarea
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={activeTool.placeholder}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
            {error && (
              <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Uses your current Potential Map context automatically.
              </span>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold rounded-lg"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loading ? 'Analyzing...' : 'Run Instrument'}</span>
              </button>
            </div>
          </form>

          {currentResult && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <div className="text-xs text-slate-500">
                  {currentResult.toolTitle} · <span className="font-mono">{currentResult.createdAt.slice(0, 10)}</span>
                </div>
                <h3 className="text-xl font-bold text-[#0B1220] mt-1">{currentResult.headline}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{currentResult.executiveSummary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {currentResult.sections.map((sec, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-[#FAF9F6] border border-slate-200">
                    <h4 className="text-xs font-bold text-[#0B1220] mb-2">{sec.title}</h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside leading-relaxed">
                      {sec.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {currentResult.assumptionsAndLimits.length > 0 && (
                <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/70">
                  <h4 className="text-xs font-bold text-amber-900 mb-1.5">Transparent Assumptions & Limitations</h4>
                  <ul className="space-y-1 text-xs text-amber-900/90 list-disc list-inside">
                    {currentResult.assumptionsAndLimits.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/60 text-sm text-teal-900">
                <strong className="text-xs block mb-0.5">Recommended Immediate Next Step</strong>
                {currentResult.recommendedNextStep}
              </div>
            </div>
          )}

          {state.labHistory.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <History className="w-4 h-4 text-slate-600" />
                <h3 className="text-sm font-bold text-[#0B1220]">Saved Lab History ({state.labHistory.length})</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {state.labHistory.slice(0, 6).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => setCurrentResult(rec)}
                    className="w-full py-2.5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 px-2 rounded"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0B1220]">{rec.headline}</div>
                      <div className="text-xs text-slate-500">{rec.toolTitle}</div>
                    </div>
                    <span className="font-mono text-xs text-slate-400 shrink-0">{rec.createdAt.slice(0, 10)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
