"use client";

import { ComparisonResult, CompareMode } from '@/types';

interface ProfileAnalyzerProps {
    githubUrl: string;
    compareMode: CompareMode;
    loading: boolean;
    error: string | null;
    onGithubUrlChange: (value: string) => void;
    onCompareModeChange: (value: CompareMode) => void;
    onAnalyze: () => void;
    onDemo: () => void;
    comparison: ComparisonResult | null;
}

export default function ProfileAnalyzer({
    githubUrl,
    compareMode,
    loading,
    error,
    onGithubUrlChange,
    onCompareModeChange,
    onAnalyze,
    onDemo,
    comparison,
}: ProfileAnalyzerProps) {
    return (
        <section id="analyze" className="aurora-panel p-6">
            <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="space-y-2">
                    <p className="text-sm uppercase tracking-[0.35em] text-violet-200/85">Recruiter simulation input</p>
                    <h2 className="neon-title text-2xl font-semibold text-white">Analyze any GitHub profile with AI recruiter precision</h2>
                    <p className="max-w-2xl text-sm text-slate-300">
                        Paste a username or profile URL. GitRecruit AI fetches public GitHub data and generates a direct hiring assessment.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onDemo}
                    className="rounded-full border border-violet-300/20 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-50 transition hover:bg-violet-500/20"
                >
                    Play demo
                </button>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[1.8fr_0.8fr_0.8fr_auto]">
                <label className="space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">GitHub profile</span>
                    <input
                        type="text"
                        value={githubUrl}
                        onChange={(event) => onGithubUrlChange(event.target.value)}
                        placeholder="https://github.com/username"
                        className="w-full rounded-2xl border border-violet-300/15 bg-[#080715]/90 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/70"
                    />
                </label>

                <label className="space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">Compare against</span>
                    <select
                        value={compareMode}
                        onChange={(event) => onCompareModeChange(event.target.value as CompareMode)}
                        className="w-full rounded-2xl border border-violet-300/15 bg-[#080715]/90 px-4 py-3 text-white outline-none transition focus:border-violet-400/70"
                    >
                        <option value="none">No benchmark</option>
                        <option value="top-1-percent-student">Top 1% student</option>
                        <option value="google-intern-level">Google intern-level profile</option>
                    </select>
                </label>

                <div className="space-y-2">
                    <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">Runtime</span>
                    <div className="rounded-2xl border border-violet-300/15 bg-[#080715]/90 px-4 py-3 text-sm text-slate-300">
                        Under 10 seconds
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onAnalyze}
                    disabled={loading}
                    className="rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? 'Analyzing...' : 'Analyze now'}
                </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span>Uses GitHub REST API</span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span>Optional Groq narrative when configured</span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span>Cache enabled for repeated scans</span>
            </div>

            {error ? (
                <div className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                    {error}
                </div>
            ) : null}

            {comparison ? (
                <div className="mt-5 rounded-2xl border border-violet-300/15 bg-violet-500/10 p-4 text-sm text-slate-300">
                    <p className="font-semibold text-white">Compare mode</p>
                    <p className="mt-1 text-slate-300">{comparison.summary}</p>
                </div>
            ) : null}
        </section>
    );
}