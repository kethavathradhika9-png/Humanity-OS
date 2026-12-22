import type { CollaboratorProfile, UserProfile } from '../types/humanity';

export interface ComplementaryMatch {
  collaborator: CollaboratorProfile;
  complementaryScore: number; // strictly an internal sort weight for complementary gap-filling, NOT human worth
  theyFillYourGaps: string[];
  youFillTheirGaps: string[];
  sharedDomains: string[];
  explanation: string;
}

function norm(s: string): string {
  return s.toLowerCase().trim();
}

function fuzzyMatch(a: string, b: string): boolean {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.includes(nb) || nb.includes(na)) return true;
  const wordsA = na.split(/\s+/).filter((w) => w.length > 3);
  const wordsB = nb.split(/\s+/).filter((w) => w.length > 3);
  return wordsA.some((wa) => wordsB.includes(wa));
}

/**
 * Discovers COMPLEMENTARY people in the Human Potential Graph:
 * prioritizes individuals who contribute capabilities the user LACKS,
 * and who need capabilities the user already OFFERS.
 */
export function computeComplementaryMatches(
  user: UserProfile,
  candidates: CollaboratorProfile[]
): ComplementaryMatch[] {
  const userHas = [...user.skills, ...user.knowledgeAreas, ...user.resourcesOffered];
  const userNeeds = [...user.seekingCapabilities];
  const userDomains = [...user.interests, ...user.preferences.focusAreas];

  return candidates
    .map((c) => {
      const candidateHas = [...c.skills, ...c.resourcesOffered];
      const theyFillYourGaps = userNeeds.filter((need) =>
        candidateHas.some((cap) => fuzzyMatch(need, cap))
      );
      const youFillTheirGaps = c.seekingSkills.filter((need) =>
        userHas.some((cap) => fuzzyMatch(need, cap))
      );
      const sharedDomains = c.domains.filter((dom) =>
        userDomains.some((uDom) => fuzzyMatch(dom, uDom))
      );

      // Bonus for distinct (non-redundant) capabilities they bring
      const uniqueCapabilities = c.skills.filter(
        (sk) => !user.skills.some((us) => fuzzyMatch(sk, us))
      );

      const styleMatch = c.collaborationPreference === user.preferences.collaborationStyle ? 1 : 0;
      const weight =
        theyFillYourGaps.length * 4 +
        youFillTheirGaps.length * 3 +
        sharedDomains.length * 2 +
        Math.min(uniqueCapabilities.length, 3) +
        styleMatch;

      const parts: string[] = [];
      if (theyFillYourGaps.length > 0) {
        parts.push(`Brings ${theyFillYourGaps.slice(0, 2).join(' and ')} that you listed as missing.`);
      } else if (uniqueCapabilities.length > 0) {
        parts.push(`Adds distinct capabilities in ${uniqueCapabilities.slice(0, 2).join(' and ')}.`);
      }
      if (youFillTheirGaps.length > 0) {
        parts.push(`Your strengths in ${youFillTheirGaps.slice(0, 2).join(' and ')} directly match what they are seeking.`);
      }
      if (sharedDomains.length > 0) {
        parts.push(`Shared focus on ${sharedDomains.slice(0, 2).join(' & ')}.`);
      }

      return {
        collaborator: c,
        complementaryScore: weight,
        theyFillYourGaps,
        youFillTheirGaps,
        sharedDomains,
        explanation: parts.join(' ') || 'Complementary interdisciplinary profile worth exploring for cross-domain insight.',
      };
    })
    .sort((a, b) => b.complementaryScore - a.complementaryScore);
}

export interface ReadinessCriterion {
  label: string;
  met: boolean;
  detail: string;
  points: number;
  maxPoints: number;
}

/**
 * Transparent Pathway Readiness (never ranks human worth!).
 * Shows clearly which concrete workspace elements are defined.
 */
export function computePotentialReadiness(
  profile: UserProfile,
  ideaCount: number,
  projectCount: number,
  impactCount: number
): { score: number; criteria: ReadinessCriterion[] } {
  const criteria: ReadinessCriterion[] = [
    {
      label: 'Core skills mapped',
      met: profile.skills.length >= 3,
      detail: `${profile.skills.length} skills listed (target: 3+)`,
      points: Math.min(profile.skills.length, 3) * 5,
      maxPoints: 15,
    },
    {
      label: 'Missing capabilities declared',
      met: profile.seekingCapabilities.length >= 1,
      detail: profile.seekingCapabilities.length > 0
        ? `${profile.seekingCapabilities.length} gaps identified for matching`
        : 'Add at least 1 skill or resource you need',
      points: profile.seekingCapabilities.length > 0 ? 15 : 0,
      maxPoints: 15,
    },
    {
      label: 'Active goals defined',
      met: profile.goals.length >= 1,
      detail: `${profile.goals.length} measurable goals tracked`,
      points: Math.min(profile.goals.length, 2) * 10,
      maxPoints: 20,
    },
    {
      label: 'Ideas captured in workspace',
      met: ideaCount >= 1,
      detail: `${ideaCount} idea${ideaCount === 1 ? '' : 's'} documented`,
      points: ideaCount > 0 ? 15 : 0,
      maxPoints: 15,
    },
    {
      label: 'Execution project running',
      met: projectCount >= 1,
      detail: `${projectCount} active execution plan${projectCount === 1 ? '' : 's'}`,
      points: projectCount > 0 ? 20 : 0,
      maxPoints: 20,
    },
    {
      label: 'Real-world outcomes logged',
      met: impactCount >= 1,
      detail: `${impactCount} outcome record${impactCount === 1 ? '' : 's'}`,
      points: impactCount > 0 ? 15 : 0,
      maxPoints: 15,
    },
  ];
  const score = criteria.reduce((sum, c) => sum + c.points, 0);
  return { score, criteria };
}
