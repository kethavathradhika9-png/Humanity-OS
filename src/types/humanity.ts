export type GraphNodeType = 'person' | 'skill' | 'idea' | 'problem' | 'resource' | 'opportunity';

export interface GraphNode {
  id: string;
  type: GraphNodeType;
  label: string;
  summary: string;
  isUserOwned?: boolean;
  visibility?: 'private' | 'collaborators' | 'public';
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  relationship: string;
  complementary?: boolean;
}

export interface UserPreferences {
  collaborationStyle: 'async' | 'hybrid' | 'live';
  focusAreas: string[];
  discoverableInMatching: boolean;
  defaultIdeaVisibility: 'private' | 'collaborators' | 'public';
  shareLocationCityOnly: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  passwordSalt?: string;
  isGuest: boolean;
  role: string;
  organization: string;
  location: string;
  education: string;
  availabilityHoursPerWeek: number;
  bio: string;
  skills: string[];
  interests: string[];
  knowledgeAreas: string[];
  experience: string[];
  seekingCapabilities: string[];
  resourcesOffered: string[];
  goals: GoalItem[];
  achievements: AchievementItem[];
  preferences: UserPreferences;
  createdAt: string;
}

export interface GoalItem {
  id: string;
  title: string;
  category: string;
  targetDate: string;
  progress: number;
  notes: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  date: string;
  verification: 'self-reported' | 'peer-reviewed' | 'verified';
  evidenceNote: string;
}

export interface IdeaRealityReport {
  ideaUnderstanding: string;
  problemStatement: string;
  targetAudience: string[];
  existingAlternatives: string[];
  feasibilityAssessment: {
    technical: string;
    financial: string;
    social: string;
    practicalSummary: string;
  };
  missingResources: string[];
  suggestedPrototype: string;
  implementationRoadmap: {
    phase: string;
    timeframe: string;
    actions: string[];
  }[];
  neededCollaboratorRoles: string[];
  successCriteria: string[];
  keyAssumptionsToTest: string[];
  verifiedContextNotes: string[];
}

export interface IdeaItem {
  id: string;
  title: string;
  description: string;
  domain: string;
  stage: 'spark' | 'research' | 'prototype' | 'pilot' | 'active';
  visibility: 'private' | 'collaborators' | 'public';
  neededSkills: string[];
  createdAt: string;
  updatedAt: string;
  versions: {
    version: number;
    note: string;
    timestamp: string;
  }[];
  report?: IdeaRealityReport;
  reportModel?: string;
  reportGeneratedAt?: string;
}

export type OpportunityCategory =
  | 'Internships'
  | 'Scholarships'
  | 'Research'
  | 'Hackathons'
  | 'Fellowships'
  | 'Grants'
  | 'Volunteering'
  | 'Open-source'
  | 'Startup programs'
  | 'Competitions'
  | 'Mentorship'
  | 'Social innovation';

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  location: string;
  mode: 'Remote' | 'Offline' | 'Hybrid';
  eligibility: string;
  educationLevel: string;
  experienceLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels';
  funding: string;
  skills: string[];
  deadlineNote: string;
  sourceUrl: string;
  sourceLabel: string;
  verificationStatus: 'Official Program — Verify Cycle' | 'Open Rolling Program';
  summary: string;
  saved?: boolean;
}

export interface CollaboratorProfile {
  id: string;
  name: string;
  role: string;
  organization: string;
  location: string;
  availability: string;
  isDemoProfile: boolean;
  skills: string[];
  resourcesOffered: string[];
  seekingSkills: string[];
  domains: string[];
  goalsSummary: string;
  collaborationPreference: 'async' | 'hybrid' | 'live';
}

export interface CollaborationInvite {
  id: string;
  collaboratorId: string;
  collaboratorName: string;
  projectTitle: string;
  message: string;
  direction: 'sent' | 'received';
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  messages: {
    id: string;
    sender: string;
    text: string;
    timestamp: string;
  }[];
}

export interface GlobalProblem {
  id: string;
  title: string;
  category: string;
  submittedBy: string;
  region: string;
  urgency: 'Critical' | 'High' | 'Sustained';
  isDemoEntry: boolean;
  summary: string;
  neededSkills: string[];
  constraints: string;
  proposals: {
    id: string;
    author: string;
    approach: string;
    nextStep: string;
    createdAt: string;
  }[];
  createdAt: string;
}

export interface ProjectTask {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'todo' | 'in_progress' | 'blocked' | 'done';
  estimatedHours: number;
  dependency: string;
  blockerRisk: string;
  dueDate: string;
  completedAt?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  targetWindow: string;
  deliverable: string;
  completed: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  goal: string;
  status: 'Planning' | 'Active' | 'Pilot' | 'Completed';
  visibility: 'private' | 'collaborators' | 'public';
  teamMembers: string[];
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  weeklyNotes: {
    id: string;
    weekOf: string;
    summary: string;
  }[];
  createdAt: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  provider: string;
  category:
    | 'Free learning'
    | 'Open-source software'
    | 'Public datasets'
    | 'Developer tools'
    | 'Research papers'
    | 'Government schemes'
    | 'Innovation labs'
    | 'Community resources';
  cost: 'Free' | 'Free Tier / Open';
  region: string;
  url: string;
  summary: string;
  skillsCovered: string[];
  bookmarked?: boolean;
}

export interface ImpactRecord {
  id: string;
  title: string;
  category:
    | 'Problems addressed'
    | 'Projects implemented'
    | 'People helped'
    | 'Knowledge contributed'
    | 'Environmental improvements'
    | 'Community participation';
  metricLabel: string;
  metricValue: number;
  unit: string;
  date: string;
  verification: 'self-reported' | 'independently-verified';
  evidenceNote: string;
}

export interface LabAnalysisRecord {
  id: string;
  toolId: string;
  toolTitle: string;
  input: string;
  headline: string;
  executiveSummary: string;
  sections: { title: string; items: string[] }[];
  assumptionsAndLimits: string[];
  recommendedNextStep: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
}

export interface AuditEntry {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface WorkspaceState {
  profile: UserProfile;
  ideas: IdeaItem[];
  projects: ProjectItem[];
  savedOpportunityIds: string[];
  bookmarkedResourceIds: string[];
  invites: CollaborationInvite[];
  problems: GlobalProblem[];
  impactRecords: ImpactRecord[];
  labHistory: LabAnalysisRecord[];
  chatHistory: ChatMessage[];
  notifications: AppNotification[];
  auditLog: AuditEntry[];
}

export type ModuleId =
  | 'home'
  | 'potential-map'
  | 'idea-engine'
  | 'opportunity-radar'
  | 'matching'
  | 'problems'
  | 'execution'
  | 'resources'
  | 'impact'
  | 'lab'
  | 'companion'
  | 'settings';
