"use client";

import { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';

import InsightsPanel from '@/components/InsightsPanel';
import ProfileAnalyzer from '@/components/ProfileAnalyzer';
import { CompareMode, RecruiterEvaluation } from '@/types';

const DEMO_INPUT = 'https://github.com/octocat';

const heroTiles = [
  'Automated recruiter-style profile checks in seconds.',
  'Deep repo diagnostics with signal-first scoring.',
  'Practical roadmap to move from average to interview-ready.',
];

const trustedBy = ['GitHub API', 'Groq', 'Next.js', 'Tailwind', 'Framer Motion'];

const solutionRows = [
  {
    title: 'Automate profile screening',
    description:
      'Evaluate GitHub profiles at scale with a consistent recruiter rubric and transparent score breakdown.',
    tags: ['Fast reports', 'Live scoring', 'Role-ready insights'],
  },
  {
    title: 'Accelerate interview prep',
    description:
      'Convert noisy repositories into actionable strengths and interview talking points with one click.',
    tags: ['Interview script', 'Red-flag detection', 'Roadmap'],
  },
  {
    title: 'Build smarter portfolios',
    description:
      'Identify weak projects, improve README quality, and prioritize real-world impact that recruiters trust.',
    tags: ['Portfolio cleanup', 'Impact focus', 'Consistency'],
  },
];

const processSteps = [
  {
    title: 'Connect profile',
    text: 'Paste a username or profile link to start the analysis pipeline.',
  },
  {
    title: 'Simulate recruiter pass',
    text: 'We inspect project quality, activity, originality, and readability.',
  },
  {
    title: 'Ship improvement plan',
    text: 'Get verdict, action roadmap, and presentation script for interviews.',
  },
];

const benefits = [
  {
    title: 'Increased profile clarity',
    text: 'Turn scattered repos into a clear and persuasive technical narrative.',
  },
  {
    title: 'Better candidate confidence',
    text: 'Practice talking about impact using an interview-ready script.',
  },
  {
    title: 'Faster improvement cycles',
    text: 'Know exactly what to fix first with prioritized recommendations.',
  },
  {
    title: 'Data-driven feedback',
    text: 'Replace random advice with measurable scoring and breakdowns.',
  },
];

const testimonials = [
  {
    quote:
      'This gave me a brutally clear view of what recruiters actually see in my profile. The roadmap was instantly useful.',
    person: 'Aman Verma',
    role: 'Final-year CS Student',
  },
  {
    quote:
      'I fixed two weak repos and my GitHub story finally sounded coherent in interviews.',
    person: 'Nidhi Rao',
    role: 'SWE Intern Candidate',
  },
  {
    quote:
      'The score breakdown helped me focus on impact instead of polishing irrelevant projects.',
    person: 'Ritesh Singh',
    role: 'Backend Developer',
  },
  {
    quote:
      'Demo mode made it easy to show the concept in a product pitch. Very strong UX flow.',
    person: 'Karan Mehta',
    role: 'Founder',
  },
];

const faq = [
  {
    q: 'How accurate is the recruiter simulation?',
    a: 'It uses a deterministic rubric based on project quality, consistency, impact, readability, and originality. It is designed for practical guidance, not perfect hiring prediction.',
  },
  {
    q: 'Can I analyze private repositories?',
    a: 'By default the app analyzes public data only. Private repository analysis requires secure authenticated access design.',
  },
  {
    q: 'Is this useful for students and freshers?',
    a: 'Yes. The product is especially useful for early-career developers who need a clear, recruiter-aligned portfolio strategy.',
  },
  {
    q: 'What AI provider is used?',
    a: 'Narrative enrichment uses Groq when GROQ_API_KEY is configured; scoring logic remains transparent and deterministic.',
  },
];

export default function RecruiterSimulatorApp() {
  const [githubUrl, setGithubUrl] = useState(DEMO_INPUT);
  const [compareMode, setCompareMode] = useState<CompareMode>('top-1-percent-student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecruiterEvaluation | null>(null);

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
    <div id="top" className="mx-auto max-w-7xl px-4 pb-20 pt-24 lg:px-8 lg:pt-28">
      <section className="spotlight-shell relative overflow-hidden rounded-[2rem] border border-violet-300/10 px-6 py-10 shadow-2xl shadow-violet-950/40 lg:px-10 lg:py-14">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05),rgba(0,0,0,0.85))]" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <span className="neo-chip inline-flex rounded-full px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.4em] text-violet-100">
              AI Candidate Intelligence Platform
            </span>
            <div className="space-y-4">
              <h2 className="neon-title max-w-4xl text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
                Intelligent Automation for Modern Candidate Profiles
              </h2>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                Transform developer portfolios into recruiter-ready signals with automated scoring, red-flag detection, and clear action paths.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#analyze"
                className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Get Started
              </a>
              <button
                type="button"
                onClick={() => {
                  setGithubUrl(DEMO_INPUT);
                  void runAnalysis({ url: DEMO_INPUT, demo: true });
                }}
                className="rounded-full border border-violet-300/20 bg-violet-400/10 px-6 py-3 text-sm font-semibold text-violet-50 transition hover:bg-violet-400/20"
              >
                Watch Demo
              </button>
            </div>

            <div className="feature-lane pt-2">
              {heroTiles.map((item, index) => (
                <div key={item} className="feature-card rounded-[1.4rem] p-4 text-sm leading-6 text-slate-200">
                  <div className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-violet-200/85">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-100">
                      {index + 1}
                    </span>
                    Feature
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
            className="feature-card relative overflow-hidden rounded-[1.75rem] p-6"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-transparent" />
            <div className="space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Live dashboard</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Automation Snapshot</h3>
              </div>

              <div className="space-y-4 rounded-[1.4rem] bg-[#080715]/70 p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Profile URL</p>
                  <p className="mt-2 break-words text-sm text-white">{githubUrl}</p>
                </div>
                <div className="muted-divider" />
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
                <div className="rounded-[1.1rem] border border-violet-300/15 bg-violet-500/10 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Demo mode</p>
                  <p className="mt-2 text-sm text-slate-300">Loads a real public GitHub profile for instant presentation.</p>
                </div>
                <div className="rounded-[1.1rem] border border-violet-300/15 bg-violet-500/10 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Backend</p>
                  <p className="mt-2 text-sm text-slate-300">Next.js API route with GitHub caching and optional Groq refinement.</p>
                </div>
              </div>

              <div className="muted-divider" />

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span className="rounded-full border border-violet-300/20 bg-violet-500/10 px-3 py-1">ATS-friendly output</span>
                <span className="rounded-full border border-violet-300/20 bg-violet-500/10 px-3 py-1">Scorecard + roadmap</span>
                <span className="rounded-full border border-violet-300/20 bg-violet-500/10 px-3 py-1">Interview script</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mt-10">
        <p className="mb-4 text-center text-xs uppercase tracking-[0.35em] text-slate-400">Trusted infrastructure</p>
        <div className="feature-card grid gap-3 rounded-[1.2rem] px-4 py-4 text-center text-sm text-slate-300 sm:grid-cols-5">
          {trustedBy.map((name) => (
            <div key={name} className="rounded-xl border border-violet-300/15 bg-violet-500/10 px-3 py-2 font-semibold">
              {name}
            </div>
          ))}
        </div>
      </section>

      <section id="solutions" className="mt-16 space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Our solutions</p>
          <h3 className="neon-title mt-3 text-3xl font-bold text-white sm:text-4xl">AI Solutions That Lift Hiring Signal</h3>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">Replicate modern SaaS landing composition with practical feature blocks and clear CTA actions.</p>
        </div>

        <div className="space-y-5">
          {solutionRows.map((item, index) => (
            <article key={item.title} className="feature-card grid gap-6 rounded-[1.4rem] p-5 md:grid-cols-2 md:items-center md:p-6">
              <div className={index % 2 === 0 ? 'order-1' : 'order-2 md:order-1'}>
                <div className="rounded-[1rem] border border-violet-300/15 bg-[#0b091b] p-5">
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Feature visual</p>
                  <div className="mt-3 h-28 rounded-xl border border-violet-300/15 bg-[radial-gradient(circle_at_70%_20%,rgba(167,139,250,0.3),transparent_42%),linear-gradient(180deg,#121028,#090715)]" />
                </div>
              </div>
              <div className={index % 2 === 0 ? 'order-2' : 'order-1 md:order-2'}>
                <h4 className="text-2xl font-semibold text-white">{item.title}</h4>
                <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-100">
                      {tag}
                    </span>
                  ))}
                </div>
                <button type="button" className="mt-5 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                  Learn More
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="process" className="mt-16 space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Process</p>
          <h3 className="neon-title mt-3 text-3xl font-bold text-white sm:text-4xl">Our Simple, Smart, and Scalable Flow</h3>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {processSteps.map((step, index) => (
            <article key={step.title} className="feature-card rounded-[1.3rem] p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/20 text-sm font-bold text-violet-100">{index + 1}</span>
              <h4 className="mt-4 text-lg font-semibold text-white">{step.title}</h4>
              <p className="mt-2 text-sm text-slate-300">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div className="feature-card rounded-[1.5rem] p-5">
          <div className="h-56 rounded-2xl border border-violet-300/15 bg-[radial-gradient(circle_at_35%_30%,rgba(167,139,250,0.32),transparent_40%),linear-gradient(180deg,#18122f,#090715)]" />
        </div>
        <article className="feature-card rounded-[1.5rem] p-6">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Case study</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">We helped candidates improve visibility in one review cycle</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">Portfolio cleanups guided by this engine improved narrative quality, project selection, and recruiter confidence in technical interviews.</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            <li>1. Cleaner repository hierarchy</li>
            <li>2. Higher README quality</li>
            <li>3. Stronger project storytelling</li>
            <li>4. Better interview articulation</li>
          </ul>
        </article>
      </section>

      <section className="mt-16 space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Benefits</p>
          <h3 className="neon-title mt-3 text-3xl font-bold text-white sm:text-4xl">The Key Benefits of Smart Portfolio Analysis</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {benefits.map((item) => (
            <article key={item.title} className="feature-card rounded-[1.25rem] p-5">
              <h4 className="text-lg font-semibold text-white">{item.title}</h4>
              <p className="mt-2 text-sm text-slate-300">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="mt-16 space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Pricing</p>
          <h3 className="neon-title mt-3 text-3xl font-bold text-white sm:text-4xl">Best AI Automation at the Right Price</h3>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="feature-card rounded-[1.4rem] p-6">
            <p className="text-sm text-violet-200">Starter</p>
            <p className="mt-2 text-4xl font-bold text-white">$37</p>
            <p className="mt-2 text-xs text-slate-400">For individual developers improving profile quality.</p>
            <button type="button" className="mt-5 w-full rounded-full border border-violet-300/20 bg-violet-500/10 px-5 py-2 text-sm font-semibold text-violet-100">Choose plan</button>
            <ul className="mt-5 space-y-2 text-sm text-slate-300">
              <li>1. Recruiter score analysis</li>
              <li>2. Repository insights</li>
              <li>3. Improvement roadmap</li>
            </ul>
          </article>

          <article className="feature-card rounded-[1.4rem] border-violet-300/30 p-6">
            <p className="text-sm text-violet-200">Professional</p>
            <p className="mt-2 text-4xl font-bold text-white">$75</p>
            <p className="mt-2 text-xs text-slate-400">For teams, bootcamps, and recruitment workflows.</p>
            <button type="button" className="mt-5 w-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2 text-sm font-semibold text-white">Choose plan</button>
            <ul className="mt-5 space-y-2 text-sm text-slate-300">
              <li>1. Everything in Starter</li>
              <li>2. Enhanced narrative generation</li>
              <li>3. Priority API performance</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="mt-16 space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Testimonials</p>
          <h3 className="neon-title mt-3 text-3xl font-bold text-white sm:text-4xl">Why Candidates Love This Workflow</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.map((item) => (
            <article key={item.person} className="feature-card rounded-[1.2rem] p-5">
              <p className="text-sm leading-7 text-slate-300">{item.quote}</p>
              <div className="mt-4">
                <p className="text-sm font-semibold text-white">{item.person}</p>
                <p className="text-xs text-slate-400">{item.role}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-16 space-y-10">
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
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Analysis output</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">Recruiter verdict and optimization map</h3>
            </div>
            <span className="rounded-full border border-violet-300/15 bg-violet-500/10 px-4 py-2 text-xs text-slate-300">
              Built for hiring decisions
            </span>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.section
                key="loading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="aurora-panel grid gap-4 p-8 text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/10">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-300 border-t-transparent" />
                </div>
                <h3 className="text-2xl font-semibold text-white">Recruiter analyzing profile...</h3>
                <p className="text-sm text-slate-400">Fetching GitHub data, checking repo quality, and simulating recruiter judgment.</p>
              </motion.section>
            ) : null}
          </AnimatePresence>

          <InsightsPanel result={result} />
        </section>
      </div>

      <section id="faq" className="mt-16 space-y-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">FAQ</p>
          <h3 className="neon-title mt-3 text-3xl font-bold text-white sm:text-4xl">You Are Looking For Answers</h3>
        </div>

        <div className="space-y-3">
          {faq.map((item) => (
            <details key={item.q} className="feature-card rounded-2xl p-4">
              <summary className="cursor-pointer list-none text-sm font-semibold text-white">{item.q}</summary>
              <p className="mt-3 text-sm text-slate-300">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-[1.6rem] border border-violet-300/15 bg-[radial-gradient(circle_at_75%_120%,rgba(192,132,252,0.32),transparent_40%),linear-gradient(180deg,#130d2b,#0b091a)] px-6 py-10 text-center shadow-xl shadow-violet-950/40">
        <h3 className="neon-title text-3xl font-bold text-white sm:text-4xl">Let AI Do the Work So You Can Scale Faster</h3>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300">Run your next candidate profile through the full recruiter simulation and ship stronger portfolios.</p>
        <a href="#analyze" className="mt-6 inline-flex rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110">
          Analyze A Profile
        </a>
      </section>

      <footer className="mt-16 rounded-[1.5rem] border border-violet-300/10 bg-[#070512]/80 p-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <p className="text-sm font-semibold text-white">GitRecruit AI</p>
            <p className="mt-2 text-xs text-slate-400">Modern recruiter simulation for portfolio clarity, technical signal, and interview confidence.</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Links</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li><a href="#top" className="hover:text-white">Home</a></li>
              <li><a href="#solutions" className="hover:text-white">Solutions</a></li>
              <li><a href="#process" className="hover:text-white">Process</a></li>
              <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Support</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li><a href="#faq" className="hover:text-white">FAQs</a></li>
              <li><a href="#analyze" className="hover:text-white">Try Analyzer</a></li>
              <li><a href="#results" className="hover:text-white">See Results</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Newsletter</p>
            <div className="mt-3 flex gap-2">
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-full border border-violet-300/20 bg-violet-500/10 px-4 py-2 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button type="button" className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-xs font-semibold text-white">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}