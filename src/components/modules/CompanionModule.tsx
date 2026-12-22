import React, { useRef, useState } from 'react';
import { Send, AlertCircle, RotateCcw } from 'lucide-react';
import { AiClientError, askCompanion, type HealthStatus } from '../../lib/aiClient';
import { buildUserContextSummary } from '../../lib/storage';
import { uid } from '../../lib/crypto';
import type { WorkspaceState } from '../../types/humanity';

interface CompanionModuleProps {
  state: WorkspaceState;
  health: HealthStatus | null;
  onUpdateState: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
}

const STARTER_PROMPTS = [
  'What is the single most critical missing capability holding back my active goal?',
  'Give me a realistic 7-day validation plan that needs zero funding.',
  'What kinds of complementary collaborators should I seek next?',
  'List free public datasets or open-source tools useful for my current idea.',
];

export const CompanionModule: React.FC<CompanionModuleProps> = ({
  state,
  health,
  onUpdateState,
}) => {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  async function submitMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError('');
    setMessage('');

    const userMsg = {
      id: uid('msg'),
      role: 'user' as const,
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historySnapshot = state.chatHistory.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    onUpdateState((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, userMsg],
    }));

    setLoading(true);
    try {
      const res = await askCompanion({
        message: trimmed,
        userContext: buildUserContextSummary(state),
        history: historySnapshot,
      });

      onUpdateState((prev) => ({
        ...prev,
        chatHistory: [
          ...prev.chatHistory,
          {
            id: uid('msg'),
            role: 'assistant',
            content: res.reply,
            timestamp: res.generatedAt,
          },
        ],
      }));
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    } catch (err) {
      setError(
        err instanceof AiClientError
          ? err.message
          : 'Unable to reach the Gemini server route right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  function resetChat() {
    onUpdateState((prev) => ({
      ...prev,
      chatHistory: [
        {
          id: uid('msg'),
          role: 'assistant',
          content:
            'Conversation cleared. I still have your latest workspace goals, skills, and projects in context. What would you like to work through next?',
          timestamp: new Date().toISOString(),
        },
      ],
    }));
    setError('');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Context-Aware Assistant ·{' '}
            {health?.ai.configured
              ? `Connected to ${health.ai.model} (server-side)`
              : 'GEMINI_API_KEY not configured on server'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] mt-1">
            Humanity AI Companion
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
            Understands your Potential Map, goals, ideas, and active execution tasks. API credentials stay strictly on the server.
          </p>
        </div>
        <button
          type="button"
          onClick={resetChat}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 rounded-lg"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Thread</span>
        </button>
      </div>

      {!health?.ai.configured && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">Live AI integration status:</strong> No Gemini API key is configured on the server yet. Humanity OS never returns simulated responses while claiming live AI — configure <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> in the environment Secrets panel to enable real-time responses.
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl flex flex-col min-h-[520px] max-h-[68vh]">
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {state.chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="text-xs text-slate-400 mb-1">
                {msg.role === 'user' ? state.profile.name.split(' ')[0] : 'Humanity AI Companion'} ·{' '}
                <span className="font-mono">{msg.timestamp.slice(11, 16)}</span>
              </div>
              <div
                className={`max-w-2xl px-4 py-3 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#0B1220] text-white'
                    : 'bg-[#FAF9F6] border border-slate-200 text-slate-800'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500">Thinking with your workspace context...</div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3">
          {error && (
            <div className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {STARTER_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => submitMessage(p)}
                disabled={loading}
                className="px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMessage(message);
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about research, planning, feasibility, opportunities, or next actions..."
              className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-semibold rounded-lg shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
