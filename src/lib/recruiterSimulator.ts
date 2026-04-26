import {
  AttentionSignal,
  CompareMode,
  GitHubProfileSnapshot,
  GitHubRepoSnapshot,
  ProfileAnalysisOptions,
  RecruiterEvaluation,
  RepoInsight,
  ScoreBreakdown,
  ShareableBadge,
} from '@/types';

type BenchmarkProfile = {
  label: string;
  targetScore: number;
  summary: string;
};

const BENCHMARKS: Record<Exclude<CompareMode, 'none'>, BenchmarkProfile> = {
  'top-1-percent-student': {
    label: 'Top 1% student',
    targetScore: 88,
    summary: 'Very strong project polish, consistent shipping, and at least one clear standout project.',
  },
  'google-intern-level': {
    label: 'Google intern-level profile',
    targetScore: 82,
    summary: 'Readable repos, one or two projects with visible product thinking, and evidence of impact.',
  },
};

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function daysSince(dateString: string): number {
  return (Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24);
}

function calculateReadmeSignals(repo: GitHubRepoSnapshot): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = repo.readmeQuality;

  if (repo.readme) {
    reasons.push(repo.readmeQuality >= 60 ? 'README is structured and explains the project.' : 'README exists but needs stronger structure and examples.');
  } else {
    reasons.push('No README found, which makes the project hard to evaluate quickly.');
    score -= 35;
  }

  if (repo.description.trim().length > 40) {
    score += 5;
  }

  return { score: clampScore(score), reasons };
}

function calculateOriginality(repo: GitHubRepoSnapshot): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 50;
  const name = `${repo.name} ${repo.description}`.toLowerCase();

  const cloneKeywords = ['clone', 'tutorial', 'demo', 'example', 'starter', 'todo', 'weather app', 'calculator', 'portfolio'];
  const genericSignals = cloneKeywords.filter((keyword) => name.includes(keyword)).length;

  if (genericSignals > 0) {
    score -= genericSignals * 16;
    reasons.push('Project name/description looks template-driven or tutorial-like.');
  }

  if (repo.isFork) {
    score -= 25;
    reasons.push('This repo is a fork, so it adds less signal than an original build.');
  }

  if (repo.stars > 10) {
    score += 15;
    reasons.push('The project has external engagement, which suggests real value.');
  }

  if (repo.readme && repo.readme.length > 1000) {
    score += 10;
  }

  return {
    score: clampScore(score),
    reasons: reasons.length ? reasons : ['The project appears reasonably original.'],
  };
}

function calculateActivity(repo: GitHubRepoSnapshot): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 35;
  const ageDays = daysSince(repo.updatedAt);

  if (repo.isArchived) {
    score -= 35;
    reasons.push('Archived projects are weaker signals for current hiring readiness.');
  }

  if (ageDays <= 14) {
    score += 30;
    reasons.push('Very recent activity shows the project is still being maintained.');
  } else if (ageDays <= 90) {
    score += 18;
    reasons.push('Recently updated, which is positive for recruiter confidence.');
  } else if (ageDays > 365) {
    score -= 20;
    reasons.push('The project has been dormant for a long time.');
  }

  if (repo.stars > 0 || repo.forks > 0) {
    score += 10;
  }

  return {
    score: clampScore(score),
    reasons: reasons.length ? reasons : ['Activity signal is neutral.'],
  };
}

function calculateImpact(repo: GitHubRepoSnapshot): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 20;

  score += Math.min(40, repo.stars * 4);
  score += Math.min(20, repo.forks * 3);

  if (repo.readme && repo.readme.toLowerCase().includes('deploy')) {
    score += 10;
    reasons.push('Deployment instructions suggest the project is intended for real use.');
  }

  if (repo.watchers > 0) {
    score += 5;
  }

  return {
    score: clampScore(score),
    reasons: reasons.length ? reasons : ['The repo has limited evidence of user impact.'],
  };
}

function calculateQuality(repo: GitHubRepoSnapshot, readmeScore: number): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 30;

  if (repo.language) {
    score += 10;
  }

  if (repo.readme) {
    score += 15;
  }

  if (readmeScore >= 70) {
    score += 20;
  }

  if (repo.description.trim().length > 30) {
    score += 10;
  }

  if (repo.languages && Object.keys(repo.languages).length > 1) {
    score += 10;
    reasons.push('The repo uses more than one language, which can indicate a fuller product surface.');
  }

  if (repo.isArchived) {
    score -= 20;
    reasons.push('Archived repos usually lose quality signal unless they are portfolio-quality artifacts.');
  }

  return {
    score: clampScore(score),
    reasons,
  };
}

function buildRepoInsight(repo: GitHubRepoSnapshot): RepoInsight {
  const readmeSignals = calculateReadmeSignals(repo);
  const originalitySignals = calculateOriginality(repo);
  const activitySignals = calculateActivity(repo);
  const impactSignals = calculateImpact(repo);
  const qualitySignals = calculateQuality(repo, readmeSignals.score);

  const overallScore = clampScore(
    qualitySignals.score * 0.3 +
      activitySignals.score * 0.2 +
      impactSignals.score * 0.2 +
      readmeSignals.score * 0.15 +
      originalitySignals.score * 0.15,
  );

  const tag: RepoInsight['tag'] = repo.isArchived || overallScore < 35
    ? 'Archive-worthy'
    : overallScore >= 75
      ? 'Strong'
      : overallScore >= 50
        ? 'Average'
        : 'Weak';

  const recruiterNotes = [
    ...readmeSignals.reasons,
    ...originalitySignals.reasons,
    ...activitySignals.reasons,
    ...impactSignals.reasons,
  ].slice(0, 4);

  return {
    ...repo,
    tag,
    originalityScore: originalitySignals.score,
    activityScore: activitySignals.score,
    impactScore: impactSignals.score,
    qualityScore: overallScore,
    recruiterNotes,
  };
}

function calculateProfileScore(repoInsights: RepoInsight[], profile: GitHubProfileSnapshot): ScoreBreakdown {
  const topRepos = repoInsights.slice(0, 5);
  const averageRepoScore = topRepos.length ? topRepos.reduce((sum, repo) => sum + repo.qualityScore, 0) / topRepos.length : 0;

  const projectQuality = clampScore(averageRepoScore || (profile.repositories.length ? 45 : 0));

  const consistencyBase = profile.repositories.length
    ? Math.min(100, 20 + (profile.recentActivityCount * 10) + Math.min(profile.publicRepos, 20) * 4)
    : 0;
  const consistency = clampScore(profile.repositories.length ? consistencyBase : 0);

  const impactBase = profile.totalStars > 0
    ? Math.min(100, 20 + (profile.totalStars * 2) + (profile.followers * 0.5))
    : profile.followers > 20 ? 45 : 15;
  const realWorldImpact = clampScore(impactBase);

  const readabilityBase = topRepos.length
    ? topRepos.reduce((sum, repo) => sum + (repo.readme ? Math.max(repo.readmeQuality, 25) : 0), 0) / topRepos.length
    : 0;
  const readability = clampScore(readabilityBase || (profile.repositories.length ? 40 : 0));

  const originalityBase = topRepos.length ? topRepos.reduce((sum, repo) => sum + repo.originalityScore, 0) / topRepos.length : 0;
  const originality = clampScore(originalityBase || (profile.repositories.length ? 35 : 0));

  return {
    projectQuality,
    consistency,
    realWorldImpact,
    readability,
    originality,
  };
}

function buildVerdict(score: number): string {
  if (score >= 90) {
    return 'Offer-Ready';
  }

  if (score >= 80) {
    return 'Strong Interview Candidate';
  }

  if (score >= 70) {
    return 'Internship Ready';
  }

  if (score >= 55) {
    return 'Needs Portfolio Work';
  }

  return 'Not Ready Yet';
}

function buildStrengths(repoInsights: RepoInsight[], scoreBreakdown: ScoreBreakdown): string[] {
  const strengths = new Set<string>();

  if (scoreBreakdown.projectQuality >= 70) strengths.add('The strongest repos have enough polish to survive a real recruiter scan.');
  if (scoreBreakdown.consistency >= 60) strengths.add('There is enough recent activity to show the work is not abandoned.');
  if (scoreBreakdown.realWorldImpact >= 60) strengths.add('At least one project is showing external traction or clear user value.');
  if (scoreBreakdown.readability >= 60) strengths.add('The README quality is decent enough to explain the project quickly.');
  if (scoreBreakdown.originality >= 60) strengths.add('The portfolio has some original signal instead of pure tutorial clones.');

  const standoutRepo = repoInsights.find((repo) => repo.tag === 'Strong');
  if (standoutRepo) {
    strengths.add(`${standoutRepo.name} is the clearest portfolio piece right now.`);
  }

  return Array.from(strengths).slice(0, 5);
}

function buildWeaknesses(repoInsights: RepoInsight[], profile: GitHubProfileSnapshot, scoreBreakdown: ScoreBreakdown): string[] {
  const weaknesses = new Set<string>();

  if (profile.repositories.length === 0) {
    weaknesses.add('No repositories found, which is a hard stop for most recruiters.');
  }

  if (scoreBreakdown.readability < 50) weaknesses.add('Several repos are difficult to evaluate because the README coverage is weak.');
  if (scoreBreakdown.originality < 50) weaknesses.add('The portfolio has too many generic or tutorial-style projects.');
  if (scoreBreakdown.consistency < 50) weaknesses.add('Recent shipping cadence is too weak to build confidence.');
  if (scoreBreakdown.realWorldImpact < 50) weaknesses.add('There is little evidence of users, deployment, or external adoption.');

  const weakRepos = repoInsights.filter((repo) => repo.tag === 'Weak' || repo.tag === 'Archive-worthy');
  if (weakRepos.length >= 3) {
    weaknesses.add('Too many weak repositories dilute the candidate signal.');
  }

  return Array.from(weaknesses).slice(0, 5);
}

function buildRedFlags(repoInsights: RepoInsight[], profile: GitHubProfileSnapshot): string[] {
  const redFlags = new Set<string>();

  if (profile.repositories.length === 0) {
    redFlags.add('No public repos to review.');
  }

  if (repoInsights.some((repo) => repo.isFork)) {
    redFlags.add('Fork-heavy profile, which can look like copy-paste work.');
  }

  if (repoInsights.some((repo) => !repo.readme)) {
    redFlags.add('Missing README on one or more repositories.');
  }

  if (repoInsights.some((repo) => repo.tag === 'Archive-worthy')) {
    redFlags.add('Old or archived repositories are still taking up prime portfolio space.');
  }

  if (repoInsights.some((repo) => /clone|tutorial|todo|calculator|weather/i.test(`${repo.name} ${repo.description}`))) {
    redFlags.add('The portfolio contains recognizable tutorial or clone-style repos.');
  }

  return Array.from(redFlags).slice(0, 5);
}

function buildRecommendations(scoreBreakdown: ScoreBreakdown, repoInsights: RepoInsight[]): string[] {
  const recommendations: string[] = [];

  if (scoreBreakdown.readability < 70) {
    recommendations.push('Fix the README on the top 3 repos with a clear problem statement, setup, screenshots, and deployment link.');
  }

  if (scoreBreakdown.originality < 65) {
    recommendations.push('Replace tutorial-style projects with one original build that solves a real problem.');
  }

  if (scoreBreakdown.realWorldImpact < 65) {
    recommendations.push('Deploy at least 1 project and make the live URL obvious in the README.');
  }

  recommendations.push('Pin the 4 strongest repos and archive or unpin the weakest ones.');

  if (repoInsights.some((repo) => repo.tag === 'Weak' || repo.tag === 'Archive-worthy')) {
    recommendations.push('Remove or refactor low-signal repos so the portfolio tells a cleaner story.');
  }

  return recommendations.slice(0, 5);
}

function buildRoadmap(recommendations: string[]): string[] {
  return Array.from(new Set([
    'Rewrite the strongest README so a recruiter understands the project in 10 seconds.',
    'Add deployment links, screenshots, and a short architecture note to the best repo.',
    ...recommendations,
  ])).slice(0, 5);
}

function buildAttentionHeatmap(profile: GitHubProfileSnapshot, repoInsights: RepoInsight[]): AttentionSignal[] {
  const strongestRepo = repoInsights[0];
  return [
    {
      label: 'Top repo',
      intensity: strongestRepo ? strongestRepo.qualityScore : 20,
      note: strongestRepo ? `${strongestRepo.name} is the first repo a recruiter will inspect.` : 'No repo signal available.',
    },
    {
      label: 'README clarity',
      intensity: repoInsights.length
        ? Math.round(repoInsights.reduce((sum, repo) => sum + (repo.readme ? repo.readmeQuality : 0), 0) / repoInsights.length)
        : 0,
      note: 'Clear docs reduce friction during the first skim.',
    },
    {
      label: 'Recent activity',
      intensity: profile.recentActivityCount > 0 ? Math.min(100, profile.recentActivityCount * 12) : 0,
      note: profile.recentActivityCount > 0 ? 'Recent commits make the profile feel alive.' : 'No recent activity weakens confidence.',
    },
    {
      label: 'Originality',
      intensity: repoInsights.length ? Math.round(repoInsights.reduce((sum, repo) => sum + repo.originalityScore, 0) / repoInsights.length) : 0,
      note: 'Unique projects create the strongest hiring signal.',
    },
  ];
}

function buildDemoScript(score: number, verdict: string, topProjects: RepoInsight[]): string[] {
  const leadingRepo = topProjects[0]?.name ?? 'my strongest project';
  return [
    `I built ${leadingRepo}, which is the project recruiters usually notice first because it solves a real problem and has a live implementation.`,
    `My GitHub score is ${score}/100, and I can explain the tradeoffs in the code, why I chose the stack, and what I would improve next.`,
    'If you want, I can walk you through the shipping process, deployment, and the decisions behind the architecture.',
    `The current verdict is ${verdict}, but I know exactly what to change next to raise the profile signal.`,
  ];
}

function createBadgeSvg(score: number, verdict: string): ShareableBadge {
  const normalizedScore = clampScore(score);
  const accent = normalizedScore >= 80 ? '#22c55e' : normalizedScore >= 60 ? '#f59e0b' : '#ef4444';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="260" viewBox="0 0 900 260" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="900" y2="260" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0f172a"/>
          <stop offset="1" stop-color="#111827"/>
        </linearGradient>
      </defs>
      <rect width="900" height="260" rx="34" fill="url(#bg)"/>
      <rect x="24" y="24" width="852" height="212" rx="26" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
      <text x="52" y="80" fill="#E2E8F0" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700">GitRecruit AI</text>
      <text x="52" y="126" fill="#94A3B8" font-family="Inter, Arial, sans-serif" font-size="18">GitHub recruiter score badge</text>
      <text x="52" y="192" fill="#F8FAFC" font-family="Inter, Arial, sans-serif" font-size="88" font-weight="800">${normalizedScore}/100</text>
      <rect x="610" y="68" width="220" height="64" rx="20" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.35"/>
      <text x="720" y="108" text-anchor="middle" fill="${accent}" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700">${verdict}</text>
      <text x="612" y="184" fill="#CBD5E1" font-family="Inter, Arial, sans-serif" font-size="16">Shareable recruiter score</text>
    </svg>
  `.trim();

  return {
    label: 'GitHub ATS score badge',
    scoreText: `${normalizedScore}/100`,
    svg,
    dataUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    fileName: 'gitrecruit-score-badge.svg',
  };
}

async function maybeGenerateAiNarrative(payload: {
  profile: GitHubProfileSnapshot;
  score: number;
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  repoInsights: RepoInsight[];
  recommendations: string[];
}): Promise<string | null> {
  if (!process.env.GROQ_API_KEY) {
    return null;
  }

  const model = process.env.GROQ_MODEL ?? 'llama-3.1-70b-versatile';
  const prompt = [
    'You are a senior tech recruiter at a top company.',
    'Evaluate this GitHub profile brutally honestly.',
    'Reject weak candidates. Highlight real issues.',
    'Return 3-5 concise paragraphs, written like a recruiter assessment note.',
    '',
    `Candidate: ${payload.profile.username}`,
    `Score: ${payload.score}/100`,
    `Verdict: ${payload.verdict}`,
    `Strengths: ${payload.strengths.join(' | ')}`,
    `Weaknesses: ${payload.weaknesses.join(' | ')}`,
    `Recommendations: ${payload.recommendations.join(' | ')}`,
    `Top repositories: ${payload.repoInsights.slice(0, 3).map((repo) => `${repo.name} (${repo.tag})`).join(' | ')}`,
  ].join('\n');

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'You are a concise recruiter simulation engine.' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

function buildSummary(score: number, verdict: string, profile: GitHubProfileSnapshot, topProjects: RepoInsight[]): string {
  const topProjectName = topProjects[0]?.name ?? 'no standout repo yet';
  const repoCount = profile.repositories.length;

  if (repoCount === 0) {
    return 'This profile is not hireable yet because there are no public repositories to evaluate.';
  }

  if (score >= 80) {
    return `Strong profile. ${topProjectName} gives a recruiter something real to discuss, and the portfolio overall feels credible enough for serious interview consideration.`;
  }

  if (score >= 70) {
    return `Promising but uneven. ${topProjectName} creates some signal, but the portfolio still needs better documentation, originality, or shipping evidence to feel competitive.`;
  }

  return `The profile has a few positive signals, but the recruiter verdict is still ${verdict.toLowerCase()}. The portfolio needs cleaner proof of impact, stronger README quality, and less tutorial-like work.`;
}

export async function analyzeRecruiterProfile(profile: GitHubProfileSnapshot, options?: ProfileAnalysisOptions): Promise<RecruiterEvaluation> {
  const repoInsights = profile.repositories.map((repo) => buildRepoInsight(repo)).sort((left, right) => right.qualityScore - left.qualityScore);
  const scoreBreakdown = calculateProfileScore(repoInsights, profile);
  const weightedScore = clampScore(
    scoreBreakdown.projectQuality * 0.3 +
      scoreBreakdown.consistency * 0.2 +
      scoreBreakdown.realWorldImpact * 0.2 +
      scoreBreakdown.readability * 0.15 +
      scoreBreakdown.originality * 0.15,
  );

  const verdict = buildVerdict(weightedScore);
  const strengths = buildStrengths(repoInsights, scoreBreakdown);
  const weaknesses = buildWeaknesses(repoInsights, profile, scoreBreakdown);
  const recommendations = buildRecommendations(scoreBreakdown, repoInsights);
  const roadmap = buildRoadmap(recommendations);
  const topProjects = repoInsights.slice(0, 3);
  const redFlags = buildRedFlags(repoInsights, profile);
  const comparison = options?.compareMode && options.compareMode !== 'none'
    ? {
        label: BENCHMARKS[options.compareMode].label,
        targetScore: BENCHMARKS[options.compareMode].targetScore,
        gap: BENCHMARKS[options.compareMode].targetScore - weightedScore,
        summary: `${weightedScore >= BENCHMARKS[options.compareMode].targetScore ? 'This profile meets or exceeds the benchmark.' : `This profile is ${BENCHMARKS[options.compareMode].targetScore - weightedScore} points below the ${BENCHMARKS[options.compareMode].label} bar.`} ${BENCHMARKS[options.compareMode].summary}`,
      }
    : null;

  const shareableBadge = createBadgeSvg(weightedScore, verdict);
  const attentionHeatmap = buildAttentionHeatmap(profile, repoInsights);
  const demoScript = buildDemoScript(weightedScore, verdict, topProjects);
  const aiNarrative = await maybeGenerateAiNarrative({
    profile,
    score: weightedScore,
    verdict,
    strengths,
    weaknesses,
    repoInsights,
    recommendations,
  });

  return {
    profile,
    score: weightedScore,
    verdict,
    summary: buildSummary(weightedScore, verdict, profile, topProjects),
    firstImpression: profile.repositories.length === 0 ? 'No public repos, so the recruiter has no immediate technical evidence to review.' : `${topProjects[0]?.name ?? 'The portfolio'} is the first thing a recruiter will click, and ${strengths[0] ?? 'the current profile needs more proof of impact.'}`,
    strengths,
    weaknesses,
    topProjects,
    repoInsights,
    redFlags,
    recommendations,
    roadmap,
    scoreBreakdown,
    attentionHeatmap,
    comparison,
    shareableBadge,
    demoScript,
    dataStatus: profile.source === 'demo' ? 'Demo profile loaded from a real GitHub account.' : 'Live GitHub data analyzed successfully.',
    aiNarrative,
  };
}

export function buildDemoProfile(): GitHubProfileSnapshot {
  return {
    username: 'octocat',
    name: 'The Octocat',
    bio: 'A friendly GitHub mascot profile used for demo analysis.',
    avatarUrl: 'https://github.githubassets.com/images/modules/logos_page/Octocat.png',
    profileUrl: 'https://github.com/octocat',
    company: null,
    location: 'GitHub',
    blog: null,
    followers: 0,
    following: 0,
    publicRepos: 8,
    publicGists: 0,
    createdAt: '2011-01-25T18:44:36Z',
    updatedAt: new Date().toISOString(),
    totalStars: 0,
    recentActivityCount: 0,
    contributionCount: 0,
    pinnedRepos: [],
    repositories: [],
    source: 'demo',
  };
}