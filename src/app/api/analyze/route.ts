import { NextRequest, NextResponse } from 'next/server';

import { fetchGitHubProfile, GitHubApiError, isGitHubApiError } from '@/lib/github';
import { analyzeRecruiterProfile, buildDemoProfile } from '@/lib/recruiterSimulator';
import { AnalysisRequest } from '@/types';
import { extractGitHubUsername } from '@/lib/validators';

export const runtime = 'nodejs';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const payload = (await request.json()) as AnalysisRequest;

    const compareMode = payload.compareMode ?? 'none';
    const username = extractGitHubUsername(payload.url ?? '');

    if (!payload.demo && !username) {
      return NextResponse.json({ error: 'Provide a valid GitHub username or profile URL.' }, { status: 400 });
    }

    const profile = payload.demo
      ? await fetchGitHubProfile('octocat', { source: 'demo' }).catch(() => buildDemoProfile())
      : await fetchGitHubProfile(username ?? '', { source: 'github-api' });

    const result = await analyzeRecruiterProfile(profile, { compareMode });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof GitHubApiError || isGitHubApiError(error)) {
      const status = error.statusCode === 404 ? 404 : error.statusCode === 403 ? 429 : error.statusCode;
      const message = error.statusCode === 404
        ? 'GitHub profile not found or private.'
        : error.statusCode === 403
          ? 'GitHub API rate limit hit. Try again in a minute or add GITHUB_TOKEN.'
          : error.message;

      return NextResponse.json({ error: message }, { status });
    }

    const message = error instanceof Error ? error.message : 'Unexpected analysis failure.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}