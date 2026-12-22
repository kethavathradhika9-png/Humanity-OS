import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Trust reverse proxy headers cleanly on Cloud Run
app.set('trust proxy', 1);

app.use(express.json({ limit: '512kb' }));

// Security headers (iframe-friendly for AI Studio preview)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple sliding-window in-memory rate limiter for AI routes
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 24;

function rateLimit(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many requests in a short window. Please wait a moment and try again.',
      code: 'RATE_LIMITED',
    });
    return;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  next();
}

// Periodically prune expired buckets
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets.entries()) {
    const kept = v.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (kept.length === 0) rateBuckets.delete(k);
    else rateBuckets.set(k, kept);
  }
}, 5 * 60_000).unref();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeText(value: unknown, maxLen = 4000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

function handleAiError(res: Response, err: unknown): void {
  const message = err instanceof Error ? err.message : 'AI request failed.';
  const statusMatch = message.match(/\b(400|401|403|404|429|500|503)\b/);
  const status = statusMatch ? Number(statusMatch[1]) : 500;
  if (message.includes('API_KEY_INVALID') || status === 403 || status === 401) {
    res.status(status === 401 ? 401 : 403).json({
      error: 'Gemini API access was denied. Verify the configured server API key in Settings > Secrets.',
      code: 'API_KEY_INVALID',
    });
    return;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || status === 429) {
    res.status(429).json({
      error: 'AI quota reached for the current billing window. Please try again later.',
      code: 'QUOTA_EXCEEDED',
    });
    return;
  }
  console.error('[HUMANITY OS AI Error]', message);
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: 'Unable to complete the AI analysis right now. Please retry.',
    code: 'UPSTREAM_ERROR',
  });
}

function requireClient(res: Response): GoogleGenAI | null {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Live Gemini AI is not configured on this server. Add GEMINI_API_KEY in environment secrets to enable real-time analysis.',
      code: 'API_KEY_MISSING',
    });
    return null;
  }
  return ai;
}

// Health & integration status endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
  res.json({
    status: 'ok',
    service: 'HUMANITY OS',
    ai: {
      configured: aiConfigured,
      provider: 'Google Gemini Interactions API',
      model: 'gemini-helium',
    },
    storage: {
      mode: 'browser-local',
      note: 'User profiles, graph data, and workspace records are stored locally in your browser with full JSON export.',
    },
    timestamp: new Date().toISOString(),
  });
});

// 1. Idea to Reality Engine
app.post('/api/ai/idea-reality', rateLimit, async (req: Request, res: Response) => {
  const ai = requireClient(res);
  if (!ai) return;

  const title = sanitizeText(req.body?.title, 200);
  const description = sanitizeText(req.body?.description, 3500);
  const context = sanitizeText(req.body?.context, 1500);

  if (!description || description.length < 15) {
    res.status(400).json({ error: 'Please describe your idea in at least a few sentences (15+ characters).' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the Idea to Reality Engine inside HUMANITY OS, a free global human potential and problem-solving platform originating from SNIST, Hyderabad. Produce an honest, rigorous, deeply practical Idea Reality Report. Never flatter or invent fake market figures. Clearly separate assumptions that require field validation from grounded established facts. Keep every field concrete and actionable.',
      input: `Idea Title: ${title || 'Untitled Idea'}\n\nIdea Description:\n${description}\n\nUser Background & Context:\n${context || 'Not specified'}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            ideaUnderstanding: { type: 'string' },
            problemStatement: { type: 'string' },
            targetAudience: { type: 'array', items: { type: 'string' } },
            existingAlternatives: { type: 'array', items: { type: 'string' } },
            feasibilityAssessment: {
              type: 'object',
              properties: {
                technical: { type: 'string' },
                financial: { type: 'string' },
                social: { type: 'string' },
                practicalSummary: { type: 'string' },
              },
              required: ['technical', 'financial', 'social', 'practicalSummary'],
            },
            missingResources: { type: 'array', items: { type: 'string' } },
            suggestedPrototype: { type: 'string' },
            implementationRoadmap: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  phase: { type: 'string' },
                  timeframe: { type: 'string' },
                  actions: { type: 'array', items: { type: 'string' } },
                },
                required: ['phase', 'timeframe', 'actions'],
              },
            },
            neededCollaboratorRoles: { type: 'array', items: { type: 'string' } },
            successCriteria: { type: 'array', items: { type: 'string' } },
            keyAssumptionsToTest: { type: 'array', items: { type: 'string' } },
            verifiedContextNotes: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'ideaUnderstanding',
            'problemStatement',
            'targetAudience',
            'existingAlternatives',
            'feasibilityAssessment',
            'missingResources',
            'suggestedPrototype',
            'implementationRoadmap',
            'neededCollaboratorRoles',
            'successCriteria',
            'keyAssumptionsToTest',
            'verifiedContextNotes',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ report: parsed, model: 'gemini-helium', generatedAt: new Date().toISOString() });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 2. Execution Engine AI Task Plan Generator
app.post('/api/ai/execution-plan', rateLimit, async (req: Request, res: Response) => {
  const ai = requireClient(res);
  if (!ai) return;

  const projectTitle = sanitizeText(req.body?.projectTitle, 200);
  const goal = sanitizeText(req.body?.goal, 2000);
  const skills = sanitizeText(req.body?.skills, 600);
  const timeline = sanitizeText(req.body?.timeline, 200);

  if (!goal || goal.length < 10) {
    res.status(400).json({ error: 'Please specify a concrete project goal (10+ characters).' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the Execution Engine inside HUMANITY OS. Break down a real-world goal or project into realistic, non-generic executable tasks with concrete dependencies, blocker warnings, and measurable milestones. No motivational fluff.',
      input: `Project: ${projectTitle || 'New Project'}\nGoal: ${goal}\nCurrent Skills/Resources: ${skills || 'Beginner'}\nTarget Timeline: ${timeline || '4 weeks'}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            milestones: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  targetWindow: { type: 'string' },
                  deliverable: { type: 'string' },
                },
                required: ['title', 'targetWindow', 'deliverable'],
              },
            },
            tasks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  priority: { type: 'string' },
                  estimatedHours: { type: 'number' },
                  dependency: { type: 'string' },
                  blockerRisk: { type: 'string' },
                  dueOffsetDays: { type: 'number' },
                },
                required: ['title', 'priority', 'estimatedHours', 'dependency', 'blockerRisk', 'dueOffsetDays'],
              },
            },
            firstAction48h: { type: 'string' },
          },
          required: ['milestones', 'tasks', 'firstAction48h'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ plan: parsed, model: 'gemini-helium', generatedAt: new Date().toISOString() });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 3. Humanity Lab (10 specialized analytical tools)
const LAB_PROMPTS: Record<string, string> = {
  what_if:
    'Analyze alternative radically different approaches to solving the stated problem. Compare conventional path vs. 3 distinct alternative paths, highlighting trade-offs, resources required, and unexpected leverage.',
  missing_piece:
    'Identify the exact missing resources, skills, institutional access, data, or collaborator archetypes blocking progress right now. Distinguish critical blockers from nice-to-haves.',
  collective_intel:
    'Design a multi-disciplinary collective intelligence protocol explaining how diverse contributors (technical, domain, community, policy) can combine small modular contributions to tackle this complex challenge.',
  idea_evolution:
    'Suggest how to evolve the current version of this idea into sharper, more resilient iterations (v1 field test, v2 community pilot, v3 scalable open model) with explicit pivot triggers.',
  opportunity_gap:
    'Diagnose concrete structural and preparation barriers preventing this person from accessing their target opportunities. Offer a realistic free closure plan for each gap.',
  first_result:
    'Create a tightly scoped 7-day First Result Accelerator plan so a beginner achieves one genuine, verifiable real-world outcome without waiting for funding or permission.',
  challenge_room:
    'Structure a collaborative Global Challenge Room brief: shared problem framing, open research questions, workstream roles, ground rules, and immediate sprint tasks.',
  feasibility:
    'Conduct a rigorous multi-dimensional Solution Feasibility Analysis covering technical, financial, social adoption, regulatory/ethical, and operational maintenance realities.',
  resource_bridge:
    'Map every stated missing resource to genuinely free, open-source, public dataset, government scheme, university lab, or community alternatives.',
  impact_prediction:
    'Model potential real-world impact across conservative, realistic, and high-adoption scenarios using strictly transparent assumptions. Explicitly warn that projections are estimates, never guaranteed outcomes.',
};

app.post('/api/ai/lab', rateLimit, async (req: Request, res: Response) => {
  const ai = requireClient(res);
  if (!ai) return;

  const toolId = sanitizeText(req.body?.toolId, 40);
  const userInput = sanitizeText(req.body?.input, 3500);
  const profileContext = sanitizeText(req.body?.profileContext, 1500);

  const instruction = LAB_PROMPTS[toolId];
  if (!instruction) {
    res.status(400).json({ error: 'Unknown Humanity Lab tool selected.' });
    return;
  }
  if (!userInput || userInput.length < 10) {
    res.status(400).json({ error: 'Please provide enough detail (10+ characters) for analysis.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are HUMANITY LAB, an advanced problem-solving research engine inside HUMANITY OS. ${instruction} Never fabricate statistics or claim predictions are guaranteed.`,
      input: `Input Scenario:\n${userInput}\n\nUser Context:\n${profileContext || 'None provided'}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            executiveSummary: { type: 'string' },
            sections: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  items: { type: 'array', items: { type: 'string' } },
                },
                required: ['title', 'items'],
              },
            },
            assumptionsAndLimits: { type: 'array', items: { type: 'string' } },
            recommendedNextStep: { type: 'string' },
          },
          required: ['headline', 'executiveSummary', 'sections', 'assumptionsAndLimits', 'recommendedNextStep'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ result: parsed, toolId, model: 'gemini-helium', generatedAt: new Date().toISOString() });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 4. Humanity AI Companion (context-aware multi-turn chat)
app.post('/api/ai/companion', rateLimit, async (req: Request, res: Response) => {
  const ai = requireClient(res);
  if (!ai) return;

  const message = sanitizeText(req.body?.message, 3000);
  const userContext = sanitizeText(req.body?.userContext, 3000);
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

  if (!message) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  try {
    const historyTranscript = rawHistory
      .map((m: { role?: unknown; content?: unknown }) => {
        const role = m?.role === 'assistant' ? 'Companion' : 'User';
        const content = sanitizeText(m?.content, 1200);
        return content ? `${role}: ${content}` : '';
      })
      .filter(Boolean)
      .join('\n\n');

    const prompt = [
      historyTranscript ? `Recent conversation:\n${historyTranscript}` : '',
      `User message:\n${message}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are the Humanity AI Companion inside HUMANITY OS — a free global human potential and problem-solving platform founded as a student-led innovation from SNIST, Hyderabad. You help with research, planning, feasibility analysis, problem-solving, opportunity discovery, execution, and skill development.
Be grounded, intellectually honest, concise, warm, and deeply practical. Never give generic motivational speeches. Never fabricate specific deadlines, URLs, or fake scholarship names — if you mention categories of programs, clearly tell users to verify dates on official sources. Never rank human worth numerically.

Active User Profile & Workspace Context:
${userContext || 'Exploring as guest.'}`,
      input: prompt,
      store: false,
    });

    res.json({
      reply: interaction.output_text?.trim() || 'I could not generate a response for that prompt. Please rephrase and try again.',
      model: 'gemini-helium',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 5. Human Potential Graph Insights & Complementary Match Explanation
app.post('/api/ai/potential-insights', rateLimit, async (req: Request, res: Response) => {
  const ai = requireClient(res);
  if (!ai) return;

  const profileSummary = sanitizeText(req.body?.profileSummary, 2500);
  const focus = sanitizeText(req.body?.focus, 400);

  if (!profileSummary) {
    res.status(400).json({ error: 'Profile context is required.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You analyze a user inside the Human Potential Graph (People, Skills, Ideas, Problems, Resources, Opportunities). Identify complementary capabilities they are missing, practical next connections, and free skill-building steps. Never judge or score human worth.',
      input: `Profile Summary:\n${profileSummary}\n\nFocus Area: ${focus || 'Overall potential path'}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            insights: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  detail: { type: 'string' },
                  graphLink: { type: 'string' },
                },
                required: ['title', 'detail', 'graphLink'],
              },
            },
            missingCapabilities: { type: 'array', items: { type: 'string' } },
            recommendedCollaboratorTypes: { type: 'array', items: { type: 'string' } },
          },
          required: ['insights', 'missingCapabilities', 'recommendedCollaboratorTypes'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ analysis: parsed, model: 'gemini-helium', generatedAt: new Date().toISOString() });
  } catch (err) {
    handleAiError(res, err);
  }
});

// Mount Vite in dev or static build in production
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HUMANITY OS running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
