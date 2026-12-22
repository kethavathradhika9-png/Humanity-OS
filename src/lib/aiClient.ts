import type { IdeaRealityReport } from '../types/humanity';

export interface HealthStatus {
  status: string;
  service: string;
  ai: {
    configured: boolean;
    provider: string;
    model: string;
  };
  storage: {
    mode: string;
    note: string;
  };
}

export class AiClientError extends Error {
  code?: string;
  status: number;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AiClientError(
      data?.error || 'Request could not be completed.',
      res.status,
      data?.code
    );
  }
  return data as T;
}

export async function fetchHealth(): Promise<HealthStatus | null> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return null;
    return (await res.json()) as HealthStatus;
  } catch {
    return null;
  }
}

export async function generateIdeaRealityReport(payload: {
  title: string;
  description: string;
  context: string;
}): Promise<{ report: IdeaRealityReport; model: string; generatedAt: string }> {
  return postJson('/api/ai/idea-reality', payload);
}

export async function generateExecutionPlan(payload: {
  projectTitle: string;
  goal: string;
  skills: string;
  timeline: string;
}): Promise<{
  plan: {
    milestones: { title: string; targetWindow: string; deliverable: string }[];
    tasks: {
      title: string;
      priority: string;
      estimatedHours: number;
      dependency: string;
      blockerRisk: string;
      dueOffsetDays: number;
    }[];
    firstAction48h: string;
  };
  model: string;
  generatedAt: string;
}> {
  return postJson('/api/ai/execution-plan', payload);
}

export async function runHumanityLab(payload: {
  toolId: string;
  input: string;
  profileContext: string;
}): Promise<{
  result: {
    headline: string;
    executiveSummary: string;
    sections: { title: string; items: string[] }[];
    assumptionsAndLimits: string[];
    recommendedNextStep: string;
  };
  toolId: string;
  model: string;
  generatedAt: string;
}> {
  return postJson('/api/ai/lab', payload);
}

export async function askCompanion(payload: {
  message: string;
  userContext: string;
  history: { role: 'user' | 'assistant'; content: string }[];
}): Promise<{ reply: string; model: string; generatedAt: string }> {
  return postJson('/api/ai/companion', payload);
}

export async function generatePotentialInsights(payload: {
  profileSummary: string;
  focus?: string;
}): Promise<{
  analysis: {
    insights: { title: string; detail: string; graphLink: string }[];
    missingCapabilities: string[];
    recommendedCollaboratorTypes: string[];
  };
  model: string;
  generatedAt: string;
}> {
  return postJson('/api/ai/potential-insights', payload);
}
