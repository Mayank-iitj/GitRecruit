export type CompareMode = 'none' | 'top-1-percent-student' | 'google-intern-level';

export type RepoTag = 'Strong' | 'Average' | 'Weak' | 'Archive-worthy';

export interface GitHubRepoSnapshot {
    id: number;
    name: string;
    fullName: string;
    url: string;
    description: string;
    language: string | null;
    languages: Record<string, number>;
    stars: number;
    forks: number;
    watchers: number;
    issues: number;
    isFork: boolean;
    isArchived: boolean;
    pushedAt: string;
    updatedAt: string;
    createdAt: string;
    defaultBranch: string;
    readme: string | null;
    readmeQuality: number;
}

export interface GitHubProfileSnapshot {
    username: string;
    name: string | null;
    bio: string | null;
    avatarUrl: string;
    profileUrl: string;
    company: string | null;
    location: string | null;
    blog: string | null;
    followers: number;
    following: number;
    publicRepos: number;
    publicGists: number;
    createdAt: string;
    updatedAt: string;
    totalStars: number;
    recentActivityCount: number;
    contributionCount: number | null;
    pinnedRepos: GitHubRepoSnapshot[];
    repositories: GitHubRepoSnapshot[];
    source: 'github-api' | 'demo';
}

export interface RepoInsight extends GitHubRepoSnapshot {
    tag: RepoTag;
    originalityScore: number;
    activityScore: number;
    impactScore: number;
    qualityScore: number;
    recruiterNotes: string[];
}

export interface ScoreBreakdown {
    projectQuality: number;
    consistency: number;
    realWorldImpact: number;
    readability: number;
    originality: number;
}

export interface ComparisonResult {
    label: string;
    targetScore: number;
    gap: number;
    summary: string;
}

export interface AttentionSignal {
    label: string;
    intensity: number;
    note: string;
}

export interface ShareableBadge {
    label: string;
    scoreText: string;
    svg: string;
    dataUrl: string;
    fileName: string;
}

export interface RecruiterEvaluation {
    profile: GitHubProfileSnapshot;
    score: number;
    verdict: string;
    summary: string;
    firstImpression: string;
    strengths: string[];
    weaknesses: string[];
    topProjects: RepoInsight[];
    repoInsights: RepoInsight[];
    redFlags: string[];
    recommendations: string[];
    roadmap: string[];
    scoreBreakdown: ScoreBreakdown;
    attentionHeatmap: AttentionSignal[];
    comparison: ComparisonResult | null;
    shareableBadge: ShareableBadge;
    demoScript: string[];
    dataStatus: string;
    aiNarrative: string | null;
}

export interface AnalysisRequest {
    url?: string;
    compareMode?: CompareMode;
    demo?: boolean;
}

export interface ProfileAnalysisOptions {
    compareMode?: CompareMode;
}