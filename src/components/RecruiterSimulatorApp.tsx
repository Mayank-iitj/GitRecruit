"use client";

import { useMemo, useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';

import InsightsPanel from '@/components/InsightsPanel';
import ProfileAnalyzer from '@/components/ProfileAnalyzer';
import { CompareMode, RecruiterEvaluation } from '@/types';

const DEMO_INPUT = 'https://github.com/octocat';

export default function RecruiterSimulatorApp() {
  const [githubUrl, setGithubUrl] = useState(DEMO_INPUT);
  const [compareMode, setCompareMode] = useState<CompareMode>('top-1-percent-student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecruiterEvaluation | null>(null);

  const heroCopy = useMemo(
    () => [
      'Recruiter-style evaluation, not a vanity dashboard.',
      'GitHub strength score, repo-level analysis, red flags, and a step-by-step improvement roadmap.',
      'Works with public GitHub profiles, demo mode, and optional LLM narrative enrichment.',
    ],
    [],
  );

  async function runAnalysis(payload: { url?: string; demo?: boolean }) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: payload.url ?? githubUrl,
          demo: payload.demo ?? false,
          compareMode,
        }),
      });

      const data = (await response.json()) as RecruiterEvaluation | { error: string };

      if (!response.ok) {
        if ('error' in data) {
          throw new Error(data.error);
        }

        throw new Error('Failed to analyze profile.');
      }

      setResult(data as RecruiterEvaluation);
    } catch (analysisError) {
      const message = analysisError instanceof Error ? analysisError.message : 'Unknown analysis error.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="top" className="mx-auto max-w-7xl px-4 pb-16 pt-24 lg:px-8 lg:pt-28">
      <section className="hero-glow relative overflow-hidden rounded-[2rem] border border-white/5 bg-black/70 px-6 py-8 shadow-2xl shadow-black/50 lg:px-10 lg:py-12">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05),rgba(0,0,0,0.85))]" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.4em] text-white/90">
              New Season: Recruiter Simulation
            </span>
            <div className="space-y-4">
              <h2 className="max-w-4xl text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
                Your GitHub, judged like a Netflix front page pick.
              </h2>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                GitRecruit AI scans public GitHub data, then turns your portfolio into a cinematic, brutally honest recruiter review with score, strengths, weaknesses, and an upgrade path.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#analyze"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-red-600 hover:text-white"
              >
                Analyze Now
              </a>
              <button
                type="button"
                onClick={() => {
                  setGithubUrl(DEMO_INPUT);
                  void runAnalysis({ url: DEMO_INPUT, demo: true });
                }}
                className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Play Demo
              </button>
            </div>

            <div className="netflix-rail pt-2">
              {heroCopy.map((item, index) => (
                <div key={item} className="poster-card rounded-[1.4rem] p-4 text-sm leading-6 text-slate-200">
                  <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-red-300/80">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600/20 text-xs font-bold text-red-200">
                      {index + 1}
                    </span>
                    Highlight
                  </div>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="poster-card relative overflow-hidden rounded-[1.75rem] p-6"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 via-rose-500 to-transparent" />
            <div className="space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Featured title</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Recruiter Eye View</h3>
              </div>

              <div className="space-y-4 rounded-[1.4rem] bg-black/60 p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Profile URL</p>
                  <p className="mt-2 break-words text-sm text-white">{githubUrl}</p>
                </div>
                <div className="netflix-divider" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Benchmark</p>
                    <p className="mt-2 text-sm text-white">{compareMode.replace(/-/g, ' ')}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Runtime</p>
                    <p className="mt-2 text-sm text-white">Under 10 seconds</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.1rem] border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Demo mode</p>
                  <p className="mt-2 text-sm text-slate-300">Loads a real public GitHub profile for instant presentation.</p>
                </div>
                <div className="rounded-[1.1rem] border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Backend</p>
                  <p className="mt-2 text-sm text-slate-300">Next.js API route with GitHub caching and optional LLM refinement.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mt-10 space-y-10">
        <ProfileAnalyzer
          githubUrl={githubUrl}
          compareMode={compareMode}
          loading={loading}
          error={error}
          onGithubUrlChange={setGithubUrl}
          onCompareModeChange={setCompareMode}
          onAnalyze={() => {
            void runAnalysis({ url: githubUrl, demo: false });
          }}
          onDemo={() => {
            setGithubUrl(DEMO_INPUT);
            void runAnalysis({ url: DEMO_INPUT, demo: true });
          }}
          comparison={result?.comparison ?? null}
        />

        <section id="results" className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Now playing</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">Recruiter verdict and portfolio rails</h3>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
              Scroll through the story
            </span>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.section
                key="loading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-panel grid gap-4 p-8 text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-300 border-t-transparent" />
                </div>
                <h3 className="text-2xl font-semibold text-white">Recruiter analyzing profile...</h3>
                <p className="text-sm text-slate-400">Fetching GitHub data, checking repo quality, and simulating recruiter judgment.</p>
              </motion.section>
            ) : null}
          </AnimatePresence>

          <InsightsPanel result={result} />
        </section>
      </div>
    </div>
  );
}