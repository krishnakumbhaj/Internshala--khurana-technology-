"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const STAGES = ["Applied", "Phone Screen", "Interview", "Offer", "Rejected"];

const DEMO_CARDS = [
  { company: "Stripe", role: "Frontend Engineer", stage: 0, color: "#6366f1" },
  { company: "Vercel", role: "DX Engineer", stage: 1, color: "#8b5cf6" },
  { company: "Linear", role: "Product Designer", stage: 2, color: "#06b6d4" },
  { company: "Figma", role: "SWE II", stage: 3, color: "#10b981" },
  { company: "Notion", role: "Backend Eng", stage: 4, color: "#f43f5e" },
];

const FEATURES = [
  {
    icon: "✦",
    title: "AI-Powered Parsing",
    desc: "Paste any job description. Our AI extracts company, role, skills, seniority, and location — instantly.",
  },
  {
    icon: "◈",
    title: "Resume Bullet Suggestions",
    desc: "Get 3–5 tailored resume bullets for each role. Specific, not generic. Copy with one click.",
  },
  {
    icon: "⬡",
    title: "Kanban Pipeline",
    desc: "Drag cards through Applied → Phone Screen → Interview → Offer. Visual clarity at every stage.",
  },
  {
    icon: "◎",
    title: "Full Application Details",
    desc: "Track JD links, notes, salary range, date applied. Edit or delete anytime.",
  },
];

export default function LandingPage() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("mousemove", handleMouse);
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#080808] text-white overflow-x-hidden font-sans selection:bg-indigo-500/30">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500&display=swap');

        * { box-sizing: border-box; }

        body { font-family: 'DM Sans', sans-serif; }

        .font-display { font-family: 'DM Serif Display', serif; }
        .font-mono-custom { font-family: 'DM Mono', monospace; }

        .glow-cursor {
          position: fixed;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%);
          pointer-events: none;
          transform: translate(-50%, -50%);
          transition: left 0.3s ease, top 0.3s ease;
          z-index: 0;
        }

        .card-tilt {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .card-tilt:hover {
          transform: translateY(-4px) rotate(-0.5deg);
          box-shadow: 0 24px 60px rgba(0,0,0,0.5);
        }

        .shimmer-border {
          position: relative;
        }
        .shimmer-border::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1px;
          background: linear-gradient(135deg, rgba(99,102,241,0.6), rgba(139,92,246,0.1), rgba(6,182,212,0.4));
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
        }

        .kanban-col {
          animation: slideUp 0.6s ease forwards;
          opacity: 0;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .hero-text-reveal {
          animation: revealUp 0.8s cubic-bezier(0.16,1,0.3,1) forwards;
          opacity: 0;
          transform: translateY(30px);
        }

        @keyframes revealUp {
          to { opacity: 1; transform: translateY(0); }
        }

        .dot-grid {
          background-image: radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 28px 28px;
        }

        .tag-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 8px;
          border-radius: 99px;
          font-size: 10px;
          font-family: 'DM Mono', monospace;
          font-weight: 500;
          letter-spacing: 0.05em;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.6);
        }

        .ai-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.05); }
        }

        .parse-card {
          background: linear-gradient(145deg, #0f0f1a, #0a0a14);
          border: 1px solid rgba(99,102,241,0.2);
        }

        .btn-primary {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }
        .btn-primary::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #7c3aed, #6366f1);
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .btn-primary:hover::after { opacity: 1; }
        .btn-primary span { position: relative; z-index: 1; }

        .noise {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 100;
          opacity: 0.025;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          background-size: 128px 128px;
        }
      `}</style>

      {/* Noise overlay */}
      <div className="noise" />

      {/* Cursor glow */}
      {mounted && (
        <div
          className="glow-cursor"
          style={{ left: mousePos.x, top: mousePos.y }}
        />
      )}

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-5 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-indigo-400 text-xl">◈</span>
          <span className="font-mono-custom text-sm font-500 tracking-tight text-white/90">
            trackr.<span className="text-indigo-400">ai</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/sign-in"
            className="font-mono-custom text-xs text-white/50 hover:text-white/90 transition-colors px-4 py-2"
          >
            sign in
          </Link>
          <Link href="/sign-up">
            <button className="btn-primary font-mono-custom text-xs px-4 py-2 rounded-lg">
              <span>get started →</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center dot-grid pt-20 overflow-hidden"
      >
        {/* Ambient blobs */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full opacity-20 blur-[100px]"
          style={{
            background: "radial-gradient(ellipse, #6366f1 0%, transparent 70%)",
            transform: `translate(-50%, calc(-50% + ${scrollY * 0.15}px))`,
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-10 blur-[80px]"
          style={{ background: "#06b6d4" }}
        />

        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto px-6">
          {/* Badge */}
          <div
            className="shimmer-border rounded-full mb-8 hero-text-reveal"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="px-4 py-1.5 rounded-full bg-white/[0.03] font-mono-custom text-xs text-indigo-300 tracking-widest uppercase">
              ✦ AI-Powered · Job Tracking · Kanban
            </div>
          </div>

          {/* Headline */}
          <h1
            className="font-display text-6xl md:text-8xl leading-none tracking-tight mb-6 hero-text-reveal"
            style={{ animationDelay: "0.25s" }}
          >
            Your job hunt,
            <br />
            <em className="text-indigo-400 not-italic">orchestrated.</em>
          </h1>

          <p
            className="text-white/40 text-lg max-w-xl leading-relaxed mb-10 hero-text-reveal font-light"
            style={{ animationDelay: "0.4s" }}
          >
            Paste a job description. AI fills the card. Track every application
            through a clean Kanban pipeline — from Applied to Offer.
          </p>

          <div
            className="flex items-center gap-4 hero-text-reveal"
            style={{ animationDelay: "0.55s" }}
          >
            <Link href="/sign-up">
              <button className="btn-primary px-7 py-3.5 rounded-xl text-sm font-medium tracking-wide">
                <span>Start tracking free →</span>
              </button>
            </Link>
            <Link href="/sign-in">
              <button className="px-7 py-3.5 rounded-xl text-sm font-medium text-white/50 hover:text-white/80 border border-white/10 hover:border-white/20 transition-all">
                Sign in
              </button>
            </Link>
          </div>
        </div>

        {/* ── KANBAN PREVIEW ── */}
        <div
          className="relative z-10 w-full max-w-5xl mx-auto mt-20 px-6 hero-text-reveal"
          style={{ animationDelay: "0.7s" }}
        >
          <div className="relative rounded-2xl overflow-hidden border border-white/[0.07] bg-[#0b0b0b]/80 backdrop-blur-sm shadow-2xl">
            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="font-mono-custom text-xs text-white/20 ml-3">
                trackr.ai — board
              </span>
            </div>

            {/* Kanban columns */}
            <div className="flex gap-3 p-4 overflow-x-auto">
              {STAGES.map((stage, i) => {
                const card = DEMO_CARDS.find((c) => c.stage === i);
                return (
                  <div
                    key={stage}
                    className="kanban-col flex-1 min-w-[140px]"
                    style={{ animationDelay: `${0.8 + i * 0.1}s` }}
                  >
                    <div className="flex items-center justify-between mb-2 px-1">
                      <span className="font-mono-custom text-[10px] text-white/30 uppercase tracking-widest">
                        {stage}
                      </span>
                      {card && (
                        <span
                          className="w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-mono-custom"
                          style={{
                            background: card.color + "22",
                            color: card.color,
                          }}
                        >
                          1
                        </span>
                      )}
                    </div>
                    <div className="min-h-[140px] rounded-xl bg-white/[0.02] border border-white/[0.05] p-2 flex flex-col gap-2">
                      {card && (
                        <div
                          className="rounded-lg p-3 card-tilt cursor-pointer"
                          style={{
                            background: card.color + "11",
                            border: `1px solid ${card.color}30`,
                          }}
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full mb-2"
                            style={{ background: card.color }}
                          />
                          <div className="font-medium text-xs text-white/80 leading-tight">
                            {card.company}
                          </div>
                          <div className="font-mono-custom text-[10px] text-white/30 mt-0.5 leading-tight">
                            {card.role}
                          </div>
                          <div className="mt-2 flex gap-1 flex-wrap">
                            <span className="tag-pill">AI parsed</span>
                          </div>
                        </div>
                      )}
                      {!card && (
                        <div className="flex-1 flex items-center justify-center">
                          <span className="font-mono-custom text-[10px] text-white/10">
                            + drop here
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <div className="relative z-10 mt-12 flex flex-col items-center gap-2 opacity-30 pb-8">
          <div className="w-px h-8 bg-white/30" />
          <span className="font-mono-custom text-[10px] tracking-widest text-white/40 uppercase">
            scroll
          </span>
        </div>
      </section>

      {/* ── AI PARSE DEMO ── */}
      <section className="relative py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-30" />
        <div className="relative z-10 max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="font-mono-custom text-xs text-indigo-400 tracking-widest uppercase mb-4">
              ✦ AI Parser
            </div>
            <h2 className="font-display text-5xl leading-tight mb-6">
              Paste JD.
              <br />
              <span className="text-white/30">Watch it</span> fill.
            </h2>
            <p className="text-white/40 leading-relaxed text-sm mb-8 font-light">
              Our OpenAI-powered parser reads the entire job description and
              extracts every relevant field — company, role, required skills,
              nice-to-haves, seniority, and location — in under two seconds.
            </p>
            <div className="flex flex-col gap-3">
              {[
                "Company & role name",
                "Required + nice-to-have skills",
                "Seniority & location",
                "3–5 tailored resume bullets",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="text-indigo-400 text-sm">→</span>
                  <span className="font-mono-custom text-xs text-white/50">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Parse card mockup */}
          <div className="parse-card rounded-2xl p-6 shimmer-border">
            <div className="font-mono-custom text-[10px] text-white/20 uppercase tracking-widest mb-4">
              Input → Parsed Output
            </div>

            {/* Input box */}
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-4 mb-4 text-xs font-mono-custom text-white/25 leading-relaxed">
              {`"...We're looking for a Senior Frontend Engineer to join our growth team. You'll work with React, TypeScript, and Next.js..."`}
            </div>

            <div className="flex items-center gap-2 mb-4">
              <div className="flex-1 h-px bg-white/[0.07]" />
              <span className="ai-pulse font-mono-custom text-[10px] text-indigo-400">
                ◈ parsing
              </span>
              <div className="flex-1 h-px bg-white/[0.07]" />
            </div>

            {/* Output fields */}
            {[
              { label: "company", value: "Acme Corp" },
              { label: "role", value: "Senior Frontend Engineer" },
              { label: "seniority", value: "Senior" },
              { label: "skills", value: "React · TypeScript · Next.js" },
              { label: "location", value: "Remote / SF" },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex items-start gap-3 py-2 border-b border-white/[0.04] last:border-0"
              >
                <span className="font-mono-custom text-[10px] text-white/25 w-20 flex-shrink-0">
                  {label}
                </span>
                <span className="font-mono-custom text-[10px] text-indigo-300">
                  {value}
                </span>
              </div>
            ))}

            {/* Resume bullets preview */}
            <div className="mt-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 p-4">
              <div className="font-mono-custom text-[10px] text-indigo-400/60 uppercase tracking-widest mb-3">
                Resume Bullets
              </div>
              {[
                "Led migration of legacy codebase to Next.js, reducing TTI by 42%",
                "Built reusable React component library used across 3 product teams",
              ].map((bullet, i) => (
                <div key={i} className="flex items-start gap-2 mb-2 last:mb-0">
                  <span className="text-indigo-400/40 mt-0.5 text-xs">•</span>
                  <span className="font-mono-custom text-[10px] text-white/35 leading-relaxed">
                    {bullet}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES GRID ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="font-mono-custom text-xs text-white/20 tracking-widest uppercase mb-4">
              Everything you need
            </div>
            <h2 className="font-display text-5xl">
              Built for the{" "}
              <span className="text-indigo-400 italic">modern</span> job hunt
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="group shimmer-border rounded-2xl p-8 bg-white/[0.02] hover:bg-white/[0.04] transition-all cursor-default"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-2xl mb-5 text-indigo-400/60 group-hover:text-indigo-400 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-display text-2xl mb-3">{f.title}</h3>
                <p className="text-white/35 text-sm leading-relaxed font-light">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PIPELINE VISUALIZATION ── */}
      <section className="py-24 px-6 overflow-hidden">
        <div className="max-w-5xl mx-auto text-center mb-16">
          <div className="font-mono-custom text-xs text-white/20 tracking-widest uppercase mb-4">
            Your pipeline
          </div>
          <h2 className="font-display text-5xl">
            Every stage, at a{" "}
            <span className="text-indigo-400 italic">glance</span>
          </h2>
        </div>

        <div className="max-w-5xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          {STAGES.map((stage, i) => (
            <div key={stage} className="flex items-center gap-2">
              <div
                className="px-5 py-3 rounded-full shimmer-border bg-white/[0.02] font-mono-custom text-xs tracking-wide"
                style={{ color: DEMO_CARDS[i].color }}
              >
                {stage}
              </div>
              {i < STAGES.length - 1 && (
                <span className="text-white/10 text-xs font-mono-custom">→</span>
              )}
            </div>
          ))}
        </div>

        <p className="text-center font-mono-custom text-xs text-white/20 mt-6">
          drag &amp; drop between stages
        </p>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-32 px-6 overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 blur-[120px]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, #6366f1, transparent 60%)",
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <h2 className="font-display text-6xl md:text-7xl leading-none mb-6">
            Land the role.
            <br />
            <em className="text-indigo-400">Not the chaos.</em>
          </h2>
          <p className="text-white/30 text-base mb-10 font-light leading-relaxed">
            Stop losing track in spreadsheets. Start tracking with AI.
          </p>
          <Link href="/sign-up">
            <button className="btn-primary px-10 py-4 rounded-2xl text-sm font-medium tracking-wide">
              <span>Create your board — it&apos;s free →</span>
            </button>
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/[0.05] py-10 px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-indigo-400">◈</span>
            <span className="font-mono-custom text-xs text-white/30">
              trackr.ai
            </span>
          </div>
          <div className="font-mono-custom text-[10px] text-white/15">
            built with Next.js · TypeScript · OpenAI
          </div>
        </div>
      </footer>
    </main>
  );
}