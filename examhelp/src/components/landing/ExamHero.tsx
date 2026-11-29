"use client";

import { useAccount, useLeft } from "@/components/landing/GdLanding";
import type { ExamLandingCfg } from "@/data/examLandings";
import { MOCK_SERIES } from "@/data/mockTests";

// Corporate-style gradient hero + trust strip for exam landings with `premium: true` (CTET first, 29 Nov 2026).
// No price and no "free" words here: price stays in the shared buy card (data-sale, hidden in the app).
const ICONS: Record<string, string> = {
  pattern: "M9 12l2 2 4-4M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z",
  explain: "M12 6v12m-6-6h12M4 4h16v16H4z",
  result: "M4 19h16M7 16V10m5 6V6m5 10v-4",
  mobile: "M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zm3 17h2",
};
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function ExamHero({ cfg }: { cfg: ExamLandingCfg }) {
  const S = MOCK_SERIES[cfg.series];
  const left = useLeft(cfg);
  const a = useAccount(cfg);
  const login = `/login.html?next=/examhelp${cfg.path}`;
  const d = left ? Math.floor(left / 864e5) : 0;
  const h = left ? Math.floor(left / 36e5) % 24 : 0;
  const m = left ? Math.floor(left / 6e4) % 60 : 0;
  const facts = [
    ["परीक्षा तिथि (Exam date)", cfg.dateLongHi],
    ["पैक (Pack)", cfg.packHi ?? `${S.total} फुल टेस्ट`],
    ["हर टेस्ट (Each test)", S.meta?.hi ?? ""],
    ["भाषा (Language)", "हिंदी + English"],
  ].filter(([, v]) => v);
  const trust = [
    ["pattern", "परीक्षा जैसा पैटर्न", "Exam-like pattern"],
    ["explain", "हर प्रश्न की व्याख्या", "Explanations"],
    ["result", "तुरंत रिज़ल्ट व विश्लेषण", "Instant result"],
    ["mobile", "मोबाइल पर कभी भी", "Anytime on mobile"],
  ];

  return (
    <>
      <section aria-labelledby="hero-h" className="ex-hero">
        <span className="ex-hero-glow" aria-hidden="true" />
        <span className="ex-hero-grid" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
          <div>
            <p className="ex-hero-badge">
              <span className="ex-hero-dot" aria-hidden="true" />
              {cfg.examHi} • {cfg.examEn}
            </p>
            <h2 id="hero-h" className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-[2.75rem]">
              {cfg.label} की संपूर्ण तैयारी,
              <span className="ex-hero-accent block">एक भरोसेमंद प्लेटफ़ॉर्म पर</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {cfg.packHi ?? `${S.total} फुल टेस्ट`}: असली परीक्षा जैसा टाइमर, तुरंत रिज़ल्ट और हर प्रश्न की व्याख्या।{" "}
              <span className="text-slate-400">Structured, exam-pattern mock tests with detailed explanations.</span>
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              {a.ready && a.loggedIn ? (
                <a href="#tests" className="ex-hero-cta">
                  टेस्ट सीरीज़ देखें (View tests)&nbsp;→
                </a>
              ) : (
                <a href={login} className="ex-hero-cta">
                  रजिस्टर करें, Test 1 शुरू करें (Register &amp;&nbsp;start)&nbsp;→
                </a>
              )}
              <p className="text-xs text-slate-400">
                सिर्फ़ ईमेल से 1 मिनट में रजिस्ट्रेशन।
                <br className="hidden sm:block" /> Register with your email in 1 minute.
              </p>
            </div>
          </div>

          <aside className="ex-hero-panel" aria-label="Exam snapshot">
            <p className="text-xs font-bold text-slate-400">परीक्षा एक नज़र में • <span className="uppercase tracking-[0.14em]">Exam snapshot</span></p>
            <dl className="mt-4 divide-y divide-white/10">
              {facts.map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-sm text-slate-400">{k}</dt>
                  <dd className="text-right text-sm font-semibold text-white">{v}</dd>
                </div>
              ))}
            </dl>
            {left ? (
              <div className="mt-4" role="timer" aria-label={`${d} days left`}>
                <p className="text-xs font-semibold text-slate-400">परीक्षा में शेष समय (Time left)</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    [d, "दिन / Days"],
                    [h, "घंटे / Hrs"],
                    [m, "मिनट / Min"],
                  ].map(([v, l]) => (
                    <div key={l} className="ex-hero-time">
                      <b className="block text-2xl leading-none">{String(v).padStart(2, "0")}</b>
                      <small className="mt-1 block text-[11px] text-slate-400">{l}</small>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      <div className="ex-trust">
        <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-3 py-4 lg:grid-cols-4">
          {trust.map(([ic, hi, en]) => (
            <li key={ic} className="flex items-center gap-3">
              <span className="ex-trust-ic">
                <Icon d={ICONS[ic]} />
              </span>
              <span className="leading-tight">
                <b className="block text-sm text-ink-900">{hi}</b>
                <span className="text-xs text-ink-500">{en}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
