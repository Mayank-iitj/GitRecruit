# GitRecruit AI

GitRecruit AI is a production-ready Next.js application that simulates how a recruiter reviews a GitHub profile. It pulls public GitHub data, scores the portfolio, detects weak or tutorial-style repositories, and returns a blunt hiring verdict with a clear improvement roadmap.

## What it ships

- Public GitHub profile analysis from a username or profile URL.
- Recruiter-style score, verdict, strengths, weaknesses, red flags, and action plan.
- Repo-by-repo breakdown with README, activity, originality, and impact heuristics.
- Recruiter eye view with a 10-second scan summary and attention heatmap.
- Shareable ATS-style badge with image download.
- Compare mode against benchmark profiles.
- Demo mode using a real public GitHub profile.
- Optional OpenAI narrative enrichment when `OPENAI_API_KEY` is configured.

## Local setup

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Environment variables

Use [.env.example](.env.example) as the source of truth.

- `API_URL` defaults to `https://api.github.com`
- `GITHUB_TOKEN` increases GitHub API limits and unlocks GraphQL-pinned repo access
- `OPENAI_API_KEY` enables the optional recruiter narrative
- `OPENAI_MODEL` defaults to `gpt-4o-mini`

## Validation

```bash
npm run typecheck
npm test
npm run build
```

## Deployment

- Frontend and API: Vercel
- Runtime: Node.js 18+
- External services: GitHub REST API, optional GitHub GraphQL API, optional OpenAI API

## Notes

- Private GitHub profiles cannot be fully evaluated without authenticated access.
- The app caches GitHub API results in memory for repeat requests.
- Rate limits are handled with clear API errors, and `GITHUB_TOKEN` is the recommended production setting.# GitRecruit
