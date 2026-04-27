"use client";

import Image from 'next/image';

import { RecruiterEvaluation } from '@/types';

interface InsightsPanelProps {
    result: RecruiterEvaluation | null;
}

function scoreClass(score: number): string {
    if (score >= 80) {
        return 'from-emerald-400 to-cyan-300';
    }

    if (score >= 60) {
        return 'from-amber-400 to-orange-300';
    }

    return 'from-rose-400 to-red-300';
}

export default function InsightsPanel({ result }: InsightsPanelProps) {
    if (!result) {
        return null;
    }

    return (
        <section className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr]">
            <div className="space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                    <article className="feature-card rounded-[1.5rem] bg-gradient-to-br from-violet-700/20 to-[#080715] p-6 md:col-span-1">
                        <p className="text-xs uppercase tracking-[0.35em] text-violet-200/80">GitHub strength score</p>
                        <div className={`mt-4 inline-flex rounded-full bg-gradient-to-r ${scoreClass(result.score)} bg-clip-text text-5xl font-black text-transparent`}>
                            {result.score}
                        </div>
                        <p className="mt-3 text-sm text-slate-300">{result.verdict}</p>
                    </article>

                    <article className="feature-card rounded-[1.5rem] p-6 md:col-span-2">
                        <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Recruiter verdict</p>
                        <h3 className="mt-3 text-2xl font-semibold text-white">{result.summary}</h3>
                        <p className="mt-3 text-sm leading-6 text-slate-300">{result.aiNarrative ?? result.firstImpression}</p>
                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
                            {result.redFlags.map((flag) => (
                                <span key={flag} className="rounded-full border border-rose-400/20 bg-rose-500/10 px-3 py-1 text-rose-100">
                                    {flag}
                                </span>
                            ))}
                        </div>
                    </article>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <article className="feature-card rounded-[1.5rem] p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-white">Strengths</h3>
                            <span className="text-xs uppercase tracking-[0.3em] text-slate-400">Play</span>
                        </div>
                        <ul className="mt-4 space-y-3 text-sm text-slate-300">
                            {result.strengths.map((item) => (
                                <li key={item} className="rounded-2xl border border-emerald-400/10 bg-emerald-500/5 px-4 py-3">
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </article>

                    <article className="feature-card rounded-[1.5rem] p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-white">Weaknesses</h3>
                            <span className="text-xs uppercase tracking-[0.3em] text-slate-400">Skip</span>
                        </div>
                        <ul className="mt-4 space-y-3 text-sm text-slate-300">
                            {result.weaknesses.map((item) => (
                                <li key={item} className="rounded-2xl border border-amber-400/10 bg-amber-500/5 px-4 py-3">
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </article>
                </div>

                <article className="feature-card rounded-[1.5rem] p-6">
                    <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">What recruiter sees in 10 seconds</p>
                            <h3 className="mt-2 text-xl font-semibold text-white">Attention heatmap</h3>
                        </div>
                        <p className="text-sm text-slate-400">First impression: {result.firstImpression}</p>
                    </div>

                    <div className="feature-lane mt-5">
                        {result.attentionHeatmap.map((signal) => (
                            <div key={signal.label} className="feature-card rounded-[1.25rem] p-4">
                                <div className="flex items-center justify-between text-sm text-white">
                                    <span>{signal.label}</span>
                                    <span>{signal.intensity}/100</span>
                                </div>
                                <div className="mt-3 h-2 rounded-full bg-white/10">
                                    <div className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-300" style={{ width: `${signal.intensity}%` }} />
                                </div>
                                <p className="mt-3 text-xs leading-5 text-slate-400">{signal.note}</p>
                            </div>
                        ))}
                    </div>
                </article>
            </div>

            <div className="space-y-6">
                <article className="feature-card rounded-[1.5rem] p-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Repo breakdown</p>
                            <h3 className="mt-2 text-xl font-semibold text-white">Top projects</h3>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                            {result.repoInsights.length} repos analyzed
                        </span>
                    </div>

                    <div className="feature-lane mt-5">
                        {result.repoInsights.slice(0, 5).map((repo) => (
                            <div key={repo.fullName} className="feature-card rounded-[1.25rem] p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <a href={repo.url} target="_blank" rel="noreferrer" className="font-semibold text-white hover:text-violet-200">
                                            {repo.name}
                                        </a>
                                        <p className="mt-1 line-clamp-3 text-xs text-slate-400">{repo.description || 'No description provided.'}</p>
                                    </div>
                                    <span className="rounded-full border border-violet-400/20 px-3 py-1 text-xs text-violet-100">{repo.tag}</span>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                                    <span>Score {repo.qualityScore}</span>
                                    <span>README {repo.readme ? 'yes' : 'no'}</span>
                                    <span>Stars {repo.stars}</span>
                                    <span>Forks {repo.forks}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="feature-card rounded-[1.5rem] p-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Score breakdown</p>
                            <h3 className="mt-2 text-xl font-semibold text-white">Weighted categories</h3>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                            Badge ready
                        </span>
                    </div>

                    <div className="mt-4 space-y-3 text-sm text-slate-300">
                        {Object.entries(result.scoreBreakdown).map(([label, value]) => (
                            <div key={label}>
                                <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-slate-400">
                                    <span>{label.replace(/([A-Z])/g, ' $1')}</span>
                                    <span>{value}</span>
                                </div>
                                <div className="mt-2 h-2 rounded-full bg-white/10">
                                    <div className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-indigo-300" style={{ width: `${value}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="feature-card rounded-[1.5rem] p-6">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Action plan</p>
                            <h3 className="mt-2 text-xl font-semibold text-white">Prioritized roadmap</h3>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Hiring ready</span>
                    </div>

                    <ol className="mt-4 space-y-3 text-sm text-slate-300">
                        {result.roadmap.map((item, index) => (
                            <li key={item} className="flex gap-3 rounded-2xl border border-violet-300/15 bg-violet-500/10 px-4 py-3">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600/30 text-xs font-semibold text-violet-100">
                                    {index + 1}
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ol>
                </article>

                <article className="feature-card rounded-[1.5rem] p-6">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Shareable badge</p>
                    <div className="mt-4 rounded-3xl border border-violet-300/15 bg-[#080715]/90 p-4">
                        <Image
                            src={result.shareableBadge.dataUrl}
                            alt={result.shareableBadge.label}
                            width={900}
                            height={260}
                            unoptimized
                            className="h-auto w-full rounded-2xl"
                        />
                    </div>
                    <a
                        href={result.shareableBadge.dataUrl}
                        download={result.shareableBadge.fileName}
                        className="mt-4 inline-flex rounded-2xl border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:border-violet-300/60 hover:bg-violet-500/20"
                    >
                        Download badge
                    </a>
                </article>

                <article className="feature-card rounded-[1.5rem] p-6">
                    <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Interview script</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">How to present this GitHub in interviews</h3>
                    <ul className="mt-4 space-y-3 text-sm text-slate-300">
                        {result.demoScript.map((line) => (
                            <li key={line} className="rounded-2xl border border-violet-300/15 bg-violet-500/10 px-4 py-3">
                                {line}
                            </li>
                        ))}
                    </ul>
                </article>
            </div>
        </section>
    );
}