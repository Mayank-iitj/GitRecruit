'use client';

import { useState, useEffect } from 'react';
import { RecruiterEvaluation, CompareMode } from '@/types';

const DEMO_INPUT = 'https://github.com/octocat';

export default function GitRecruitFrontend() {
  const [githubUrl, setGithubUrl] = useState(DEMO_INPUT);
  const [compareMode, setCompareMode] = useState<CompareMode>('top-1-percent-student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecruiterEvaluation | null>(null);
  const [navbarScrolled, setNavbarScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setNavbarScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const benchmarkLabels: Record<string, string> = {
    none: 'No Benchmark',
    'top-1-percent-student': 'Top 1% Student',
    'google-intern-level': 'Google Intern-Level',
  };

  const displayUrl = githubUrl.trim().replace('https://github.com/', '') || 'octocat';

  const loadDemo = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setGithubUrl(DEMO_INPUT);
    setCompareMode('top-1-percent-student');
    const analyzeSection = document.getElementById('analyze');
    analyzeSection?.scrollIntoView({ behavior: 'smooth' });
    handleAnalyze(DEMO_INPUT, 'top-1-percent-student');
  };

  async function handleAnalyze(overrideUrl?: string, overrideCompare?: CompareMode) {
    setLoading(true);
    setError(null);
    setResult(null);

    const val = overrideUrl ?? githubUrl.trim() ?? DEMO_INPUT;
    const cmp = overrideCompare ?? compareMode;

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: val,
          demo: val === DEMO_INPUT, // if it's octocat, run demo
          compareMode: cmp,
        }),
      });

      const data = (await response.json()) as RecruiterEvaluation | { error: string };

      if (!response.ok) {
        if ('error' in data) throw new Error(data.error);
        throw new Error('Failed to analyze profile.');
      }

      setResult(data as RecruiterEvaluation);
      setTimeout(() => {
        const resultsSection = document.getElementById('results');
        resultsSection?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }

  // Calculate languages length
  const languagesCount = result?.profile.repositories.reduce((acc, repo) => {
    Object.keys(repo.languages || {}).forEach((lang) => acc.add(lang));
    return acc;
  }, new Set<string>()).size || 0;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --red: #E50914;
          --red-dim: #8B0000;
          --red-glow: rgba(229,9,20,0.18);
          --black: #080808;
          --black-2: #111111;
          --black-3: #1a1a1a;
          --black-4: #242424;
          --white: #F2F2F2;
          --muted: #888888;
          --muted-2: #555555;
          --border: rgba(255,255,255,0.08);
          --border-hover: rgba(255,255,255,0.18);
          --font-display: 'Bebas Neue', sans-serif;
          --font-body: 'DM Sans', sans-serif;
          --font-mono: 'DM Mono', monospace;
        }

        html { scroll-behavior: smooth; }

        body {
          background: var(--black);
          color: var(--white);
          font-family: var(--font-body);
          font-size: 16px;
          line-height: 1.6;
          min-height: 100vh;
          overflow-x: hidden;
        }

        /* Grain overlay */
        body::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 1000;
          opacity: 0.4;
        }

        /* ── NAV ── */
        nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 4rem;
          height: 64px;
          background: linear-gradient(to bottom, rgba(8,8,8,0.98) 0%, rgba(8,8,8,0) 100%);
          transition: background 0.3s;
        }

        nav.scrolled {
          background: rgba(8,8,8,0.97);
          border-bottom: 0.5px solid var(--border);
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }

        .nav-logo-icon {
          width: 32px;
          height: 32px;
          background: var(--red);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 18px;
          color: #fff;
          letter-spacing: 0;
          flex-shrink: 0;
        }

        .nav-logo-text {
          font-family: var(--font-display);
          font-size: 20px;
          letter-spacing: 2px;
          color: var(--white);
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 2rem;
          list-style: none;
        }

        .nav-links a {
          color: var(--muted);
          text-decoration: none;
          font-size: 13px;
          font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition: color 0.2s;
        }

        .nav-links a:hover { color: var(--white); }

        .nav-cta {
          background: var(--red) !important;
          color: #fff !important;
          padding: 8px 18px;
          border-radius: 4px;
          font-weight: 500 !important;
          transition: background 0.2s, transform 0.15s !important;
        }

        .nav-cta:hover {
          background: #c8000f !important;
          transform: translateY(-1px);
        }

        /* ── HERO ── */
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 0 4rem;
          padding-top: 64px;
          overflow: hidden;
        }

        .hero-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 60% at 80% 50%, rgba(229,9,20,0.08) 0%, transparent 70%),
            radial-gradient(ellipse 40% 80% at 20% 80%, rgba(229,9,20,0.04) 0%, transparent 60%),
            linear-gradient(160deg, #0e0e0e 0%, #080808 100%);
          z-index: 0;
        }

        .hero-bg-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 0%, transparent 100%);
          z-index: 0;
        }

        .hero-tag {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(229,9,20,0.12);
          border: 0.5px solid rgba(229,9,20,0.35);
          border-radius: 100px;
          padding: 6px 14px;
          font-size: 12px;
          font-weight: 500;
          color: #ff4d4d;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
          width: fit-content;
        }

        .hero-tag::before {
          content: '';
          width: 6px;
          height: 6px;
          background: var(--red);
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .hero-title {
          position: relative;
          z-index: 1;
          font-family: var(--font-display);
          font-size: clamp(3.5rem, 8vw, 7rem);
          line-height: 0.92;
          letter-spacing: 2px;
          color: var(--white);
          max-width: 760px;
          margin-bottom: 1.5rem;
        }

        .hero-title .accent { color: var(--red); }

        .hero-sub {
          position: relative;
          z-index: 1;
          font-size: 17px;
          color: var(--muted);
          max-width: 500px;
          line-height: 1.7;
          font-weight: 300;
          margin-bottom: 2.5rem;
        }

        .hero-actions {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--red);
          color: #fff;
          text-decoration: none;
          font-size: 15px;
          font-weight: 500;
          padding: 14px 28px;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          letter-spacing: 0.02em;
        }

        .btn-primary:hover {
          background: #c8000f;
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(229,9,20,0.35);
        }

        .btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.06);
          color: var(--white);
          text-decoration: none;
          font-size: 15px;
          font-weight: 400;
          padding: 14px 28px;
          border-radius: 4px;
          border: 0.5px solid var(--border-hover);
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }

        .btn-secondary:hover {
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.28);
        }

        .play-icon {
          width: 18px;
          height: 18px;
          background: rgba(255,255,255,0.15);
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .hero-stats {
          position: relative;
          z-index: 1;
          display: flex;
          gap: 2.5rem;
          margin-top: 4rem;
          padding-top: 2rem;
          border-top: 0.5px solid var(--border);
          flex-wrap: wrap;
        }

        .stat { display: flex; flex-direction: column; gap: 4px; }
        .stat-num {
          font-family: var(--font-display);
          font-size: 2rem;
          letter-spacing: 1px;
          color: var(--white);
          line-height: 1;
        }
        .stat-label {
          font-size: 12px;
          color: var(--muted);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        /* ── FEATURES ── */
        .section {
          padding: 6rem 4rem;
          position: relative;
        }

        .section-label {
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--red);
          font-family: var(--font-mono);
          margin-bottom: 1rem;
        }

        .section-title {
          font-family: var(--font-display);
          font-size: clamp(2rem, 4vw, 3.2rem);
          letter-spacing: 1.5px;
          color: var(--white);
          margin-bottom: 0.75rem;
          line-height: 1;
        }

        .section-sub {
          font-size: 15px;
          color: var(--muted);
          max-width: 500px;
          font-weight: 300;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: var(--border);
          border: 0.5px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
          margin-top: 3rem;
        }

        .feature-card {
          background: var(--black-2);
          padding: 2rem;
          transition: background 0.2s;
          position: relative;
        }

        .feature-card:hover { background: var(--black-3); }

        .feature-num {
          font-family: var(--font-display);
          font-size: 4rem;
          line-height: 1;
          color: rgba(229,9,20,0.15);
          margin-bottom: 1rem;
          display: block;
        }

        .feature-title {
          font-size: 14px;
          font-weight: 500;
          color: var(--white);
          margin-bottom: 0.5rem;
          letter-spacing: 0.03em;
        }

        .feature-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.65;
          font-weight: 300;
        }

        /* ── ANALYZE SECTION ── */
        #analyze { background: var(--black-2); }

        .analyze-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 5rem;
          align-items: start;
          margin-top: 3rem;
        }

        .analyze-form { display: flex; flex-direction: column; gap: 1.25rem; }

        .form-group { display: flex; flex-direction: column; gap: 6px; }

        .form-label {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--muted);
          font-family: var(--font-mono);
        }

        .form-input {
          background: var(--black-3);
          border: 0.5px solid var(--border-hover);
          border-radius: 6px;
          padding: 12px 14px;
          color: var(--white);
          font-family: var(--font-mono);
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          width: 100%;
        }

        .form-input::placeholder { color: var(--muted-2); }
        .form-input:focus {
          border-color: rgba(229,9,20,0.5);
          background: var(--black-4);
        }

        .form-select {
          background: var(--black-3);
          border: 0.5px solid var(--border-hover);
          border-radius: 6px;
          padding: 12px 14px;
          color: var(--white);
          font-family: var(--font-body);
          font-size: 14px;
          outline: none;
          cursor: pointer;
          width: 100%;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          transition: border-color 0.2s;
        }

        .form-select:focus { border-color: rgba(229,9,20,0.5); }
        .form-select option { background: #1a1a1a; }

        .form-btn {
          margin-top: 0.5rem;
          background: var(--red);
          color: #fff;
          border: none;
          border-radius: 6px;
          padding: 14px 24px;
          font-family: var(--font-body);
          font-size: 15px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
        }

        .form-btn:hover:not(:disabled) {
          background: #c8000f;
          transform: translateY(-1px);
          box-shadow: 0 6px 24px rgba(229,9,20,0.3);
        }

        .form-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .form-meta {
          font-size: 12px;
          color: var(--muted-2);
          font-family: var(--font-mono);
        }

        .form-demo-btn {
          background: transparent;
          border: 0.5px solid var(--border-hover);
          color: var(--muted);
          padding: 12px 20px;
          border-radius: 6px;
          font-size: 14px;
          cursor: pointer;
          font-family: var(--font-body);
          transition: background 0.2s, color 0.2s;
          width: 100%;
          text-align: center;
        }

        .form-demo-btn:hover { background: rgba(255,255,255,0.05); color: var(--white); }

        /* Info card */
        .info-card {
          background: var(--black-3);
          border: 0.5px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }

        .info-card-header {
          padding: 1rem 1.25rem;
          background: var(--black-4);
          border-bottom: 0.5px solid var(--border);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .info-card-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .info-card-title {
          font-size: 12px;
          color: var(--muted);
          font-family: var(--font-mono);
          margin-left: 4px;
        }

        .info-card-body { padding: 1.25rem; }

        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.6rem 0;
          border-bottom: 0.5px solid var(--border);
          font-size: 13px;
        }

        .info-row:last-child { border-bottom: none; }
        .info-row-label { color: var(--muted); }
        .info-row-value { color: var(--white); font-family: var(--font-mono); font-size: 12px; }
        .info-row-value.red { color: var(--red); }

        .profile-preview {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 1rem 1.25rem;
          background: rgba(229,9,20,0.05);
          border-top: 0.5px solid rgba(229,9,20,0.15);
        }

        .profile-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--black-4);
          border: 0.5px solid var(--border-hover);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 18px;
          color: var(--muted);
          flex-shrink: 0;
          overflow: hidden;
        }

        .profile-avatar img { width: 100%; height: 100%; object-fit: cover; }

        .profile-name { font-size: 14px; font-weight: 500; color: var(--white); }
        .profile-handle { font-size: 12px; color: var(--muted); font-family: var(--font-mono); }

        /* ── RESULTS PLACEHOLDER ── */
        #results { background: var(--black); }

        .results-scroll {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          padding-bottom: 1rem;
          margin-top: 2.5rem;
          scrollbar-width: thin;
          scrollbar-color: var(--muted-2) transparent;
        }

        .result-card {
          background: var(--black-2);
          border: 0.5px solid var(--border);
          border-radius: 10px;
          overflow: hidden;
          flex: 0 0 260px;
          transition: transform 0.2s, border-color 0.2s;
          cursor: default;
          position: relative;
        }

        .result-card:hover {
          transform: scale(1.03);
          border-color: var(--border-hover);
        }

        .result-card-thumb {
          height: 150px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 3rem;
          letter-spacing: 2px;
          position: relative;
          overflow: hidden;
        }

        .result-card-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(8,8,8,0.85);
          border: 0.5px solid var(--border-hover);
          border-radius: 4px;
          padding: 3px 8px;
          font-size: 11px;
          font-family: var(--font-mono);
          color: var(--white);
        }

        .result-card-body { padding: 0.9rem 1rem; }

        .result-card-title { font-size: 14px; font-weight: 500; color: var(--white); margin-bottom: 4px; }
        .result-card-meta { font-size: 12px; color: var(--muted); font-family: var(--font-mono); }

        .score-bar-wrap { margin-top: 10px; }
        .score-bar-label {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--muted);
          margin-bottom: 5px;
          font-family: var(--font-mono);
        }

        .score-bar-track {
          height: 3px;
          background: var(--black-4);
          border-radius: 2px;
          overflow: hidden;
        }

        .score-bar-fill {
          height: 100%;
          border-radius: 2px;
          background: var(--red);
          transition: width 0.8s ease;
        }

        /* ── FOOTER ── */
        footer {
          padding: 3rem 4rem;
          border-top: 0.5px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .footer-logo { display: flex; align-items: center; gap: 10px; }
        .footer-copy { font-size: 12px; color: var(--muted-2); font-family: var(--font-mono); }

        .footer-links { display: flex; gap: 1.5rem; list-style: none; }
        .footer-links a { font-size: 12px; color: var(--muted-2); text-decoration: none; transition: color 0.2s; }
        .footer-links a:hover { color: var(--muted); }

        /* ── RESPONSIVE ── */
        @media (max-width: 900px) {
          nav { padding: 0 1.5rem; }
          .nav-links { display: none; }
          .hero { padding: 0 1.5rem; padding-top: 64px; }
          .section { padding: 4rem 1.5rem; }
          .features-grid { grid-template-columns: 1fr; }
          .analyze-layout { grid-template-columns: 1fr; gap: 2.5rem; }
          footer { padding: 2rem 1.5rem; flex-direction: column; align-items: flex-start; }
        }

        /* ── ANIMATIONS ── */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .hero-tag    { animation: fadeUp 0.5s ease 0.1s both; }
        .hero-title  { animation: fadeUp 0.5s ease 0.2s both; }
        .hero-sub    { animation: fadeUp 0.5s ease 0.3s both; }
        .hero-actions{ animation: fadeUp 0.5s ease 0.4s both; }
        .hero-stats  { animation: fadeUp 0.5s ease 0.5s both; }
      ` }} />

      {/* NAV */}
      <nav id="navbar" className={navbarScrolled ? 'scrolled' : ''}>
        <a href="#top" className="nav-logo">
          <div className="nav-logo-icon">G</div>
          <span className="nav-logo-text">GitRecruit AI</span>
        </a>
        <ul className="nav-links">
          <li><a href="#top">Home</a></li>
          <li><a href="#analyze">Analyze</a></li>
          <li><a href="#results">Results</a></li>
          <li><a href="#analyze" className="nav-cta">Analyze Now</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <section className="hero" id="top">
        <div className="hero-bg"></div>
        <div className="hero-bg-grid"></div>

        <div className="hero-tag">New Season: Recruiter Simulation Engine</div>

        <h1 className="hero-title">
          Your GitHub,<br />
          Judged Like a<br />
          <span className="accent">Netflix Pick.</span>
        </h1>

        <p className="hero-sub">
          GitRecruit AI scans your public GitHub data and turns your portfolio into a cinematic, brutally honest recruiter review — score, strengths, red flags, and an upgrade path.
        </p>

        <div className="hero-actions">
          <a href="#analyze" className="btn-primary">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 2l10 5.5L3 13V2z" fill="white"/></svg>
            Analyze Now
          </a>
          <a href="#analyze" className="btn-secondary" onClick={loadDemo}>
            <span className="play-icon">
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M2 1l5 3L2 7V1z" fill="white"/></svg>
            </span>
            Play Demo
          </a>
        </div>

        <div className="hero-stats">
          <div className="stat">
            <span className="stat-num">10s</span>
            <span className="stat-label">Runtime</span>
          </div>
          <div className="stat">
            <span className="stat-num">100%</span>
            <span className="stat-label">Public API</span>
          </div>
          <div className="stat">
            <span className="stat-num">LLM</span>
            <span className="stat-label">Narrative Engine</span>
          </div>
          <div className="stat">
            <span className="stat-num">0</span>
            <span className="stat-label">Auth Required</span>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="section-label">01 — What It Does</div>
        <h2 className="section-title">Ruthless. Cinematic. Accurate.</h2>
        <p className="section-sub">Not a vanity dashboard. A recruiter simulation trained to judge like the real thing.</p>

        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-num">01</span>
            <div className="feature-title">Recruiter-Style Evaluation</div>
            <p className="feature-desc">Not a vanity dashboard — a simulation of how a real technical recruiter evaluates your public profile, without sugar-coating.</p>
          </div>
          <div className="feature-card">
            <span className="feature-num">02</span>
            <div className="feature-title">GitHub Strength Score</div>
            <p className="feature-desc">Repo-level analysis, commit cadence, README quality, red flag detection, and a step-by-step improvement roadmap.</p>
          </div>
          <div className="feature-card">
            <span className="feature-num">03</span>
            <div className="feature-title">Demo &amp; LLM Mode</div>
            <p className="feature-desc">Works with any public GitHub profile. Demo mode loads instantly. Optional Groq narrative enrichment adds cinematic storytelling.</p>
          </div>
        </div>
      </section>

      {/* ANALYZE */}
      <section className="section" id="analyze">
        <div className="section-label">02 — Play the Trailer</div>
        <h2 className="section-title">Analyze a GitHub Profile</h2>
        <p className="section-sub">Paste a username or profile URL. Results in under 10 seconds.</p>

        <div className="analyze-layout">
          <form className="analyze-form" onSubmit={(e) => { e.preventDefault(); handleAnalyze(); }}>
            <div className="form-group">
              <label className="form-label" htmlFor="github-input">GitHub Profile</label>
              <input
                className="form-input"
                id="github-input"
                type="text"
                placeholder="https://github.com/octocat"
                autoComplete="off"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="benchmark-select">Compare Against</label>
              <select
                className="form-select"
                id="benchmark-select"
                value={compareMode}
                onChange={(e) => setCompareMode(e.target.value as CompareMode)}
              >
                <option value="none">No Benchmark</option>
                <option value="top-1-percent-student">Top 1% Student</option>
                <option value="google-intern-level">Google Intern-Level Profile</option>
              </select>
            </div>

            <button type="submit" className="form-btn" disabled={loading}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 2l10 5.5L3 13V2z" fill="white"/></svg>
              {loading ? 'Analyzing...' : 'Analyze Now'}
            </button>

            <button type="button" className="form-demo-btn" onClick={() => loadDemo()}>
              ▶ Play Demo (Loads octocat instantly)
            </button>

            <p className="form-meta">
              Uses GitHub REST API &nbsp;·&nbsp; Cache enabled &nbsp;·&nbsp; Optional Groq narrative
            </p>

            {error && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(229,9,20,0.1)', border: '1px solid rgba(229,9,20,0.3)', color: '#ff4d4d', fontSize: '14px', borderRadius: '6px' }}>
                Error: {error}
              </div>
            )}
          </form>

          <div className="info-card">
            <div className="info-card-header">
              <div className="info-card-dot" style={{ background: '#E50914' }}></div>
              <div className="info-card-dot" style={{ background: '#555', marginLeft: '4px' }}></div>
              <div className="info-card-dot" style={{ background: '#555', marginLeft: '4px' }}></div>
              <span className="info-card-title">recruiter-simulation.json</span>
            </div>
            <div className="info-card-body">
              <div className="info-row">
                <span className="info-row-label">Profile URL</span>
                <span className="info-row-value" id="card-url">{displayUrl}</span>
              </div>
              <div className="info-row">
                <span className="info-row-label">Benchmark</span>
                <span className="info-row-value red" id="card-benchmark">{benchmarkLabels[compareMode]}</span>
              </div>
              <div className="info-row">
                <span className="info-row-label">Runtime</span>
                <span className="info-row-value">Under 10 seconds</span>
              </div>
              <div className="info-row">
                <span className="info-row-label">Backend</span>
                <span className="info-row-value">Next.js API + GitHub Cache</span>
              </div>
              <div className="info-row">
                <span className="info-row-label">Demo mode</span>
                <span className="info-row-value red">Available</span>
              </div>
            </div>
            <div className="profile-preview">
              <div className="profile-avatar">
                {result?.profile.avatarUrl ? <img src={result.profile.avatarUrl} alt="avatar" /> : 'O'}
              </div>
              <div>
                <div className="profile-name">{result?.profile.name || 'The Octocat'}</div>
                <div className="profile-handle">@{result?.profile.username || 'octocat'} · {result?.profile.source === 'demo' ? 'Demo Profile' : 'Analyzed Profile'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS */}
      {result && (
        <section className="section" id="results">
          <div className="section-label">03 — Now Playing</div>
          <h2 className="section-title">Recruiter Verdict &amp; Portfolio Rails</h2>
          <p className="section-sub">Scroll through the story — strengths, weaknesses, and your improvement path.</p>

          <div className="results-scroll">
            {/* Strength Card */}
            <div className="result-card">
              <div className="result-card-thumb" style={{ background: 'linear-gradient(135deg, #1a0a0a 0%, #2d0f0f 100%)' }}>
                <span style={{ color: 'var(--red)', opacity: 0.9 }}>{result.score}</span>
                <span className="result-card-badge">Strength</span>
              </div>
              <div className="result-card-body">
                <div className="result-card-title">Overall Score</div>
                <div className="result-card-meta">{result.verdict}</div>
                <div className="score-bar-wrap">
                  <div className="score-bar-label"><span>Score</span><span>{result.score}/100</span></div>
                  <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${result.score}%` }}></div></div>
                </div>
              </div>
            </div>

            {/* Commit Cadence */}
            <div className="result-card">
              <div className="result-card-thumb" style={{ background: 'linear-gradient(135deg, #0a1a0a 0%, #0f2d0f 100%)' }}>
                <span style={{ color: '#4ade80', opacity: 0.9 }}>★★★</span>
                <span className="result-card-badge">{result.scoreBreakdown.consistency > 70 ? 'Strength' : 'Weakness'}</span>
              </div>
              <div className="result-card-body">
                <div className="result-card-title">Commit Cadence</div>
                <div className="result-card-meta">{result.scoreBreakdown.consistency > 70 ? 'Consistent contributions' : 'Irregular activity'}</div>
                <div className="score-bar-wrap">
                  <div className="score-bar-label"><span>Activity</span><span>{result.scoreBreakdown.consistency}/100</span></div>
                  <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${result.scoreBreakdown.consistency}%`, background: '#4ade80' }}></div></div>
                </div>
              </div>
            </div>

            {/* README Quality */}
            <div className="result-card">
              <div className="result-card-thumb" style={{ background: 'linear-gradient(135deg, #1a1500 0%, #2d2400 100%)' }}>
                <span style={{ color: '#facc15', opacity: 0.9 }}>⚠</span>
                <span className="result-card-badge">{result.scoreBreakdown.readability > 70 ? 'Strength' : 'Weakness'}</span>
              </div>
              <div className="result-card-body">
                <div className="result-card-title">README Quality</div>
                <div className="result-card-meta">{result.scoreBreakdown.readability > 70 ? 'Good documentation' : 'Needs improvement'}</div>
                <div className="score-bar-wrap">
                  <div className="score-bar-label"><span>Docs</span><span>{result.scoreBreakdown.readability}/100</span></div>
                  <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${result.scoreBreakdown.readability}%`, background: '#facc15' }}></div></div>
                </div>
              </div>
            </div>

            {/* Language Diversity */}
            <div className="result-card">
              <div className="result-card-thumb" style={{ background: 'linear-gradient(135deg, #080d1a 0%, #0f1e2d 100%)' }}>
                <span style={{ color: '#60a5fa', opacity: 0.9 }}>{'{ }'}</span>
                <span className="result-card-badge">Analysis</span>
              </div>
              <div className="result-card-body">
                <div className="result-card-title">Language Diversity</div>
                <div className="result-card-meta">{languagesCount} languages detected</div>
                <div className="score-bar-wrap">
                  <div className="score-bar-label"><span>Breadth</span><span>{Math.min(languagesCount * 10, 100)}/100</span></div>
                  <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${Math.min(languagesCount * 10, 100)}%`, background: '#60a5fa' }}></div></div>
                </div>
              </div>
            </div>

            {/* Upgrade Path */}
            <div className="result-card">
              <div className="result-card-thumb" style={{ background: 'linear-gradient(135deg, #0d0a1a 0%, #1a0f2d 100%)' }}>
                <span style={{ color: '#c084fc', opacity: 0.9, fontSize: '2.5rem', fontFamily: 'var(--font-display)' }}>→</span>
                <span className="result-card-badge">Roadmap</span>
              </div>
              <div className="result-card-body">
                <div className="result-card-title">Upgrade Path</div>
                <div className="result-card-meta">{result.roadmap.length} priority actions</div>
                <div className="score-bar-wrap">
                  <div className="score-bar-label"><span>Potential</span><span>+{Math.max(100 - result.score, 0)} pts</span></div>
                  <div className="score-bar-track"><div className="score-bar-fill" style={{ width: '100%', background: '#c084fc' }}></div></div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Detailed Roadmap and Notes (Optional, for more context from original design) */}
          <div style={{ marginTop: '3rem', background: 'var(--black-2)', borderRadius: '12px', border: '0.5px solid var(--border)', padding: '2rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--white)', marginBottom: '1.5rem' }}>Recruiter Summary</h3>
            <p style={{ color: 'var(--muted)', fontSize: '15px', lineHeight: '1.7', marginBottom: '2rem' }}>{result.summary}</p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              <div>
                <h4 style={{ color: '#4ade80', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>Strengths</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {result.strengths.map((s, i) => (
                    <li key={i} style={{ color: 'var(--white)', fontSize: '14px', marginBottom: '0.5rem', display: 'flex', gap: '8px' }}>
                      <span style={{ color: '#4ade80' }}>+</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 style={{ color: '#facc15', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>Areas for Improvement</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {result.weaknesses.map((w, i) => (
                    <li key={i} style={{ color: 'var(--white)', fontSize: '14px', marginBottom: '0.5rem', display: 'flex', gap: '8px' }}>
                      <span style={{ color: '#facc15' }}>-</span> {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <h4 style={{ color: '#c084fc', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '2rem', marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>Action Plan</h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {result.roadmap.map((r, i) => (
                <li key={i} style={{ color: 'var(--white)', fontSize: '14px', marginBottom: '0.5rem', display: 'flex', gap: '8px' }}>
                  <span style={{ color: '#c084fc' }}>→</span> {r}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">
          <div className="nav-logo-icon">G</div>
          <span className="nav-logo-text">GitRecruit AI</span>
        </div>
        <p className="footer-copy">© 2025 GitRecruit AI. Public GitHub data only.</p>
        <ul className="footer-links">
          <li><a href="#top">Home</a></li>
          <li><a href="#analyze">Analyze</a></li>
          <li><a href="#results">Results</a></li>
        </ul>
      </footer>
    </>
  );
}
