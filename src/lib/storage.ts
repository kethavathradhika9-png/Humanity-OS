import {
  DEFAULT_USER_PROFILE,
  DEMO_IDEAS,
  DEMO_IMPACT_RECORDS,
  DEMO_PROBLEMS,
  DEMO_PROJECTS,
} from '../data/seedData';
import type { UserProfile, WorkspaceState } from '../types/humanity';
import { hashPassword, uid, verifyPassword } from './crypto';

const ACCOUNTS_KEY = 'humanity_os_accounts_v1';
const ACTIVE_SESSION_KEY = 'humanity_os_active_user_v1';
const WORKSPACE_PREFIX = 'humanity_os_ws_v1_';

interface StoredAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export function createInitialWorkspace(profile: UserProfile): WorkspaceState {
  return {
    profile,
    ideas: profile.isGuest ? DEMO_IDEAS : [],
    projects: profile.isGuest ? DEMO_PROJECTS : [],
    savedOpportunityIds: profile.isGuest ? ['opp_gsoc', 'opp_unv'] : [],
    bookmarkedResourceIds: profile.isGuest ? ['res_cs50', 'res_data_gov_in'] : [],
    invites: [],
    problems: DEMO_PROBLEMS,
    impactRecords: profile.isGuest ? DEMO_IMPACT_RECORDS : [],
    labHistory: [],
    chatHistory: [
      {
        id: uid('msg'),
        role: 'assistant',
        content:
          'Welcome to Humanity OS. I have access to the goals, skills, ideas, and active projects in your workspace. Ask me to stress-test an idea, diagnose a missing capability, draft a practical 7-day plan, or identify the right open resources for your next step.',
        timestamp: new Date().toISOString(),
      },
    ],
    notifications: [
      {
        id: uid('notif'),
        title: 'Local workspace active',
        detail:
          'Your data is saved privately inside this browser with full JSON export. Cloud sync is disabled because Firebase setup was skipped.',
        createdAt: new Date().toISOString(),
        read: false,
      },
    ],
    auditLog: [
      {
        id: uid('aud'),
        action: profile.isGuest ? 'Guest workspace initialized' : 'Local account created',
        detail: 'Data stored locally in browser storage; private ideas remain private by default.',
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getActiveUserId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setActiveUserId(userId: string | null): void {
  try {
    if (userId) localStorage.setItem(ACTIVE_SESSION_KEY, userId);
    else localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // ignore storage quota failures
  }
}

export function loadWorkspace(userId: string): WorkspaceState | null {
  try {
    const raw = localStorage.getItem(WORKSPACE_PREFIX + userId);
    if (!raw) return null;
    return JSON.parse(raw) as WorkspaceState;
  } catch {
    return null;
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  try {
    localStorage.setItem(WORKSPACE_PREFIX + state.profile.id, JSON.stringify(state));
  } catch {
    // gracefully ignore quota errors
  }
}

export function loadGuestWorkspace(): WorkspaceState {
  const existing = loadWorkspace(DEFAULT_USER_PROFILE.id);
  if (existing) return existing;
  const fresh = createInitialWorkspace(DEFAULT_USER_PROFILE);
  saveWorkspace(fresh);
  return fresh;
}

export async function registerLocalAccount(params: {
  name: string;
  email: string;
  password: string;
  role: string;
  location: string;
  organization: string;
}): Promise<{ ok: true; state: WorkspaceState } | { ok: false; error: string }> {
  const email = params.email.trim().toLowerCase();
  const name = params.name.trim();
  if (!name || name.length < 2) return { ok: false, error: 'Please enter your full name.' };
  if (!email.includes('@') || email.length < 5) return { ok: false, error: 'Please enter a valid email address.' };
  if (params.password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' };

  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) {
    return { ok: false, error: 'An account with this email already exists on this browser. Please sign in instead.' };
  }

  const { hash, salt } = await hashPassword(params.password);
  const id = uid('usr');
  const now = new Date().toISOString();

  accounts.push({ id, email, name, passwordHash: hash, passwordSalt: salt, createdAt: now });
  writeAccounts(accounts);

  const profile: UserProfile = {
    id,
    name,
    email,
    isGuest: false,
    role: params.role.trim() || 'Explorer & Builder',
    organization: params.organization.trim() || 'Independent',
    location: params.location.trim() || 'Global',
    education: '',
    availabilityHoursPerWeek: 6,
    bio: '',
    skills: [],
    interests: [],
    knowledgeAreas: [],
    experience: [],
    seekingCapabilities: [],
    resourcesOffered: [],
    goals: [],
    achievements: [],
    preferences: {
      collaborationStyle: 'async',
      focusAreas: [],
      discoverableInMatching: false,
      defaultIdeaVisibility: 'private',
      shareLocationCityOnly: true,
    },
    createdAt: now,
  };

  const state = createInitialWorkspace(profile);
  saveWorkspace(state);
  setActiveUserId(id);
  return { ok: true, state };
}

export async function loginLocalAccount(
  emailInput: string,
  password: string
): Promise<{ ok: true; state: WorkspaceState } | { ok: false; error: string }> {
  const email = emailInput.trim().toLowerCase();
  const accounts = readAccounts();
  const match = accounts.find((a) => a.email === email);
  if (!match) {
    return { ok: false, error: 'No local account found with that email on this browser.' };
  }
  const valid = await verifyPassword(password, match.passwordHash, match.passwordSalt);
  if (!valid) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }
  const existing = loadWorkspace(match.id);
  if (!existing) {
    return { ok: false, error: 'Workspace data for this account could not be found.' };
  }
  setActiveUserId(match.id);
  return { ok: true, state: existing };
}

export function deleteAccountData(userId: string): void {
  try {
    localStorage.removeItem(WORKSPACE_PREFIX + userId);
    if (userId !== DEFAULT_USER_PROFILE.id) {
      const accounts = readAccounts().filter((a) => a.id !== userId);
      writeAccounts(accounts);
    }
    if (getActiveUserId() === userId) {
      setActiveUserId(null);
    }
  } catch {
    // ignore
  }
}

export function buildUserContextSummary(state: WorkspaceState): string {
  const { profile } = state;
  return [
    `Name: ${profile.name} (${profile.role}${profile.organization ? ` at ${profile.organization}` : ''})`,
    `Location: ${profile.location} | Availability: ${profile.availabilityHoursPerWeek} hrs/week`,
    `Skills: ${profile.skills.join(', ') || 'None added yet'}`,
    `Interests: ${profile.interests.join(', ') || 'None added yet'}`,
    `Seeking / Missing Capabilities: ${profile.seekingCapabilities.join(', ') || 'None declared'}`,
    `Resources Offered: ${profile.resourcesOffered.join(', ') || 'None declared'}`,
    `Goals: ${profile.goals.map((g) => `${g.title} (${g.progress}%)`).join('; ') || 'None'}`,
    `Ideas: ${state.ideas.map((i) => `${i.title} [${i.stage}]`).join('; ') || 'None'}`,
    `Active Projects: ${state.projects.map((p) => `${p.title} (${p.tasks.filter((t) => t.status !== 'done').length} open tasks)`).join('; ') || 'None'}`,
  ].join('\n');
}

export function exportWorkspaceJson(state: WorkspaceState): void {
  const sanitized = {
    exportedAt: new Date().toISOString(),
    platform: 'HUMANITY OS',
    version: '1.0',
    data: {
      ...state,
      profile: {
        ...state.profile,
        passwordHash: undefined,
        passwordSalt: undefined,
      },
    },
  };
  const blob = new Blob([JSON.stringify(sanitized, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `humanity-os-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
