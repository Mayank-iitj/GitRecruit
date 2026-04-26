import { GitHubProfileSnapshot, GitHubRepoSnapshot } from '@/types';

const GITHUB_API_URL = process.env.API_URL ?? 'https://api.github.com';
const DEFAULT_PER_PAGE = 100;
const REPO_ANALYSIS_LIMIT = 8;
const PROFILE_CACHE_TTL_MS = 1000 * 60 * 15;

interface CachedProfileEntry {
  expiresAt: number;
  profile: GitHubProfileSnapshot;
}

class GitHubApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'GitHubApiError';
    this.statusCode = statusCode;
  }
}

const profileCache = new Map<string, CachedProfileEntry>();

function getHeaders(): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'GitRecruit-AI',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  };
}

async function githubGet<T>(path: string): Promise<T> {
  const response = await fetch(`${GITHUB_API_URL}${path}`, {
    headers: getHeaders(),
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = await response.text();
    throw new GitHubApiError(
      `GitHub API request failed (${response.status}): ${body || response.statusText}`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

async function githubGraphQL<T>(query: string, variables: Record<string, string>): Promise<T> {
  if (!process.env.GITHUB_TOKEN) {
    throw new GitHubApiError('GitHub GraphQL requires GITHUB_TOKEN.', 401);
  }

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'GitRecruit-AI',
    },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = await response.text();
    throw new GitHubApiError(
      `GitHub GraphQL request failed (${response.status}): ${body || response.statusText}`,
      response.status,
    );
  }

  const payload = (await response.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (payload.errors?.length) {
    throw new GitHubApiError(payload.errors[0].message, 422);
  }

  if (!payload.data) {
    throw new GitHubApiError('GitHub GraphQL returned no data.', 500);
  }

  return payload.data;
}

function buildReadmeQuality(readme: string | null): number {
  if (!readme) {
    return 0;
  }

  const normalizedReadme = readme.toLowerCase();
  let score = 0;

  if (normalizedReadme.includes('# ')) score += 20;
  if (normalizedReadme.includes('install') || normalizedReadme.includes('setup')) score += 20;
  if (normalizedReadme.includes('usage') || normalizedReadme.includes('example')) score += 20;
  if (normalizedReadme.includes('deploy') || normalizedReadme.includes('demo')) score += 20;
  if (normalizedReadme.length > 600) score += 20;

  return Math.min(100, score);
}

async function fetchReadme(owner: string, repo: string): Promise<string | null> {
  try {
    const response = await githubGet<{ content: string; encoding: string }>(`/repos/${owner}/${repo}/readme`);
    if (response.encoding !== 'base64') {
      return null;
    }

    return Buffer.from(response.content.replace(/\n/g, ''), 'base64').toString('utf8');
  } catch {
    return null;
  }
}

async function fetchRepoLanguages(owner: string, repo: string): Promise<Record<string, number>> {
  try {
    return await githubGet<Record<string, number>>(`/repos/${owner}/${repo}/languages`);
  } catch {
    return {};
  }
}

async function enrichRepository(repo: {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  updated_at: string;
  created_at: string;
  default_branch: string;
}): Promise<GitHubRepoSnapshot> {
  const [owner, repositoryName] = repo.full_name.split('/');
  const [readme, languages] = await Promise.all([fetchReadme(owner, repositoryName), fetchRepoLanguages(owner, repositoryName)]);

  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    url: repo.html_url,
    description: repo.description ?? '',
    language: repo.language,
    languages,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    watchers: repo.watchers_count,
    issues: repo.open_issues_count,
    isFork: repo.fork,
    isArchived: repo.archived,
    pushedAt: repo.pushed_at,
    updatedAt: repo.updated_at,
    createdAt: repo.created_at,
    defaultBranch: repo.default_branch,
    readme,
    readmeQuality: buildReadmeQuality(readme),
  };
}

async function fetchPinnedRepos(username: string): Promise<GitHubRepoSnapshot[]> {
  const query = /* GraphQL */ `
    query PinnedRepos($login: String!) {
      user(login: $login) {
        pinnedItems(first: 6, types: [REPOSITORY]) {
          nodes {
            ... on Repository {
              id
              name
              nameWithOwner
              url
              description
              primaryLanguage {
                name
              }
              stargazerCount
              forkCount
              watchers {
                totalCount
              }
              issues {
                totalCount
              }
              isFork
              isArchived
              pushedAt
              updatedAt
              createdAt
              defaultBranchRef {
                name
              }
            }
          }
        }
      }
    }
  `;

  type GraphQLPinnedRepo = {
    id: string;
    name: string;
    nameWithOwner: string;
    url: string;
    description: string | null;
    primaryLanguage: { name: string } | null;
    stargazerCount: number;
    forkCount: number;
    watchers: { totalCount: number };
    issues: { totalCount: number };
    isFork: boolean;
    isArchived: boolean;
    pushedAt: string;
    updatedAt: string;
    createdAt: string;
    defaultBranchRef: { name: string } | null;
  };

  type GraphQLResponse = {
    user: {
      pinnedItems: {
        nodes: Array<GraphQLPinnedRepo | null>;
      };
    } | null;
  };

  try {
    const payload = await githubGraphQL<GraphQLResponse>(query, { login: username });
    const pinnedNodes = payload.user?.pinnedItems.nodes ?? [];

    return pinnedNodes.filter(Boolean).map((repo) => {
      const node = repo as GraphQLPinnedRepo;
      return {
        id: Number.parseInt(node.id.replace(/[^0-9]/g, ''), 10) || Math.abs(node.id.split('').reduce((hash, character) => ((hash << 5) - hash) + character.charCodeAt(0), 0)),
        name: node.name,
        fullName: node.nameWithOwner,
        url: node.url,
        description: node.description ?? '',
        language: node.primaryLanguage?.name ?? null,
        languages: {},
        stars: node.stargazerCount,
        forks: node.forkCount,
        watchers: node.watchers.totalCount,
        issues: node.issues.totalCount,
        isFork: node.isFork,
        isArchived: node.isArchived,
        pushedAt: node.pushedAt,
        updatedAt: node.updatedAt,
        createdAt: node.createdAt,
        defaultBranch: node.defaultBranchRef?.name ?? 'main',
        readme: null,
        readmeQuality: 0,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchGitHubProfile(username: string, options?: { source?: 'github-api' | 'demo' }): Promise<GitHubProfileSnapshot> {
  const normalizedUsername = username.trim();
  const cacheEntry = profileCache.get(normalizedUsername);
  if (cacheEntry && cacheEntry.expiresAt > Date.now()) {
    return cacheEntry.profile;
  }

  const profile = await githubGet<{
    login: string;
    name: string | null;
    bio: string | null;
    avatar_url: string;
    html_url: string;
    company: string | null;
    location: string | null;
    blog: string | null;
    followers: number;
    following: number;
    public_repos: number;
    public_gists: number;
    created_at: string;
    updated_at: string;
  }>(`/users/${normalizedUsername}`);

  const repositoriesResponse = await githubGet<Array<{
    id: number;
    name: string;
    full_name: string;
    html_url: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    watchers_count: number;
    open_issues_count: number;
    fork: boolean;
    archived: boolean;
    pushed_at: string;
    updated_at: string;
    created_at: string;
    default_branch: string;
  }>>(`/users/${normalizedUsername}/repos?per_page=${DEFAULT_PER_PAGE}&sort=pushed&direction=desc&type=owner`);

  const recentRepositories = repositoriesResponse.slice(0, REPO_ANALYSIS_LIMIT);
  const enrichedRepositories = await Promise.all(recentRepositories.map((repo) => enrichRepository(repo)));
  const pinnedRepos = await fetchPinnedRepos(normalizedUsername);

  const recentActivityCount = repositoriesResponse.filter((repo) => {
    const pushedAt = new Date(repo.pushed_at).getTime();
    const thirtyDaysAgo = Date.now() - 1000 * 60 * 60 * 24 * 30;
    return pushedAt >= thirtyDaysAgo;
  }).length;

  const totalStars = repositoriesResponse.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const profileSnapshot: GitHubProfileSnapshot = {
    username: profile.login,
    name: profile.name,
    bio: profile.bio,
    avatarUrl: profile.avatar_url,
    profileUrl: profile.html_url,
    company: profile.company,
    location: profile.location,
    blog: profile.blog,
    followers: profile.followers,
    following: profile.following,
    publicRepos: profile.public_repos,
    publicGists: profile.public_gists,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
    totalStars,
    recentActivityCount,
    contributionCount: null,
    pinnedRepos,
    repositories: enrichedRepositories,
    source: options?.source ?? 'github-api',
  };

  profileCache.set(normalizedUsername, {
    expiresAt: Date.now() + PROFILE_CACHE_TTL_MS,
    profile: profileSnapshot,
  });

  return profileSnapshot;
}

export function isGitHubApiError(error: unknown): error is GitHubApiError {
  return error instanceof GitHubApiError;
}

export { GitHubApiError };