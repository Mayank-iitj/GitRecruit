import { analyzeRecruiterProfile } from '../src/lib/recruiterSimulator';
import { GitHubProfileSnapshot } from '../src/types';

function buildProfile(overrides: Partial<GitHubProfileSnapshot>): GitHubProfileSnapshot {
    return {
        username: 'testuser',
        name: 'Test User',
        bio: 'Demo profile',
        avatarUrl: 'https://example.com/avatar.png',
        profileUrl: 'https://github.com/testuser',
        company: null,
        location: null,
        blog: null,
        followers: 42,
        following: 3,
        publicRepos: 2,
        publicGists: 0,
        createdAt: '2021-01-01T00:00:00Z',
        updatedAt: new Date().toISOString(),
        totalStars: 15,
        recentActivityCount: 1,
        contributionCount: null,
        pinnedRepos: [],
        repositories: [],
        source: 'github-api',
        ...overrides,
    };
}

describe('Recruiter Simulator', () => {
    it('returns structured recruiter insights for a strong profile', async () => {
        const profile = buildProfile({
            publicRepos: 6,
            recentActivityCount: 4,
            totalStars: 60,
            repositories: [
                {
                    id: 1,
                    name: 'ship-it',
                    fullName: 'testuser/ship-it',
                    url: 'https://github.com/testuser/ship-it',
                    description: 'Production app with deployment, tests, and docs',
                    language: 'TypeScript',
                    languages: { TypeScript: 8200, CSS: 1200 },
                    stars: 12,
                    forks: 4,
                    watchers: 2,
                    issues: 1,
                    isFork: false,
                    isArchived: false,
                    pushedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    createdAt: '2024-01-01T00:00:00Z',
                    defaultBranch: 'main',
                    readme: '# Ship It\n\n## Usage\nDeploys well.',
                    readmeQuality: 80,
                },
                {
                    id: 2,
                    name: 'ops-dashboard',
                    fullName: 'testuser/ops-dashboard',
                    url: 'https://github.com/testuser/ops-dashboard',
                    description: 'Operational dashboard with alerts, charts, and deployment notes',
                    language: 'TypeScript',
                    languages: { TypeScript: 10200, CSS: 2200 },
                    stars: 26,
                    forks: 8,
                    watchers: 5,
                    issues: 2,
                    isFork: false,
                    isArchived: false,
                    pushedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    createdAt: '2024-03-01T00:00:00Z',
                    defaultBranch: 'main',
                    readme: '# Ops Dashboard\n\n## Setup\n## Usage\n## Deploy',
                    readmeQuality: 90,
                },
                {
                    id: 3,
                    name: 'ai-notes',
                    fullName: 'testuser/ai-notes',
                    url: 'https://github.com/testuser/ai-notes',
                    description: 'AI note taker with a live demo and clear product story',
                    language: 'Python',
                    languages: { Python: 15000, HTML: 1500 },
                    stars: 18,
                    forks: 7,
                    watchers: 3,
                    issues: 4,
                    isFork: false,
                    isArchived: false,
                    pushedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    createdAt: '2024-05-20T00:00:00Z',
                    defaultBranch: 'main',
                    readme: '# AI Notes\n\n## Usage\n## Demo\n## Deploy',
                    readmeQuality: 85,
                },
            ],
        });

        const insights = await analyzeRecruiterProfile(profile);

        expect(insights.score).toBeGreaterThan(0);
        expect(insights.verdict).toMatch(/Ready|Candidate|Offer/);
        expect(insights.strengths.length).toBeGreaterThan(0);
        expect(insights.weaknesses).toBeDefined();
        expect(['ship-it', 'ops-dashboard', 'ai-notes']).toContain(insights.topProjects[0].name);
        expect(insights.shareableBadge.svg).toContain('GitRecruit AI');
    });

    it('flags empty portfolios as not ready', async () => {
        const insights = await analyzeRecruiterProfile(buildProfile({ publicRepos: 0, totalStars: 0 }));

        expect(insights.score).toBeLessThan(60);
        expect(insights.weaknesses.join(' ')).toContain('No repositories found');
        expect(insights.redFlags.join(' ')).toContain('No public repos to review');
    });

    it('detects weak clone-style repos', async () => {
        const insights = await analyzeRecruiterProfile(
            buildProfile({
                repositories: [
                    {
                        id: 2,
                        name: 'todo-clone',
                        fullName: 'testuser/todo-clone',
                        url: 'https://github.com/testuser/todo-clone',
                        description: 'A simple tutorial clone project',
                        language: 'JavaScript',
                        languages: { JavaScript: 4000 },
                        stars: 0,
                        forks: 0,
                        watchers: 0,
                        issues: 0,
                        isFork: false,
                        isArchived: false,
                        pushedAt: '2022-01-01T00:00:00Z',
                        updatedAt: '2022-01-01T00:00:00Z',
                        createdAt: '2022-01-01T00:00:00Z',
                        defaultBranch: 'main',
                        readme: null,
                        readmeQuality: 0,
                    },
                ],
            }),
            { compareMode: 'google-intern-level' },
        );

        expect(insights.repoInsights[0].tag).toMatch(/Weak|Archive-worthy/);
        expect(insights.redFlags.join(' ')).toMatch(/tutorial|clone/i);
        expect(insights.comparison).not.toBeNull();
    });
});