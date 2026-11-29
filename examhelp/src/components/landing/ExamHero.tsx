"use client";

import { useAccount, useLeft } from "@/components/landing/GdLanding";
import type { ExamLandingCfg } from "@/data/examLandings";
import { MOCK_SERIES } from "@/data/mockTests";

// Premium gradient hero for exam landing pages with `premium: true` (CTET first, 29 Nov 2026).
// No price and no "free" words here: price stays in the shared buy card (data-sale, hidden in the app).
export function ExamHero({ cfg }: { cfg: ExamLandingCfg }) {
  const S = MOCK_SERIES[cfg.series];
  const left = useLeft(cfg);
  const a = useAccount(cfg);
  const login = `/login.html?next=/examhelp${cfg.path}`;
  const d = left ? Math.floor(left / 864e5) : 0;
  const h = left ? Math.floor(left / 36e5) % 24 : 0;
  const m = left ? Math.floor(left / 6e4) % 60 : 0;
  const stats = [
    [String(cfg.packCount ?? S.total), "फुल मॉक टेस्ट", "Full mock tests"],
    [(S.meta?.hi ?? "150").split(" ")[0], "प्रश्न हर टेस्ट में", "Questions per test"],
    ["100%", "व्याख्या सहित", "With explanations"],
    ["2", "भाषा: हिंदी + English", "Bilingual"],
  ];

  return (
    <section aria-labelledby="hero-h" className="ex-hero">
      <span className="ex-hero-blob ex-hero-blob-a" aria-hidden="true" />
      <span className="ex-hero-blob ex-hero-blob-b" aria-hidden="true" />
      <span className="ex-hero-grid" aria-hidden="true" />
      <div className="container-page relative py-10 sm:py-14">
        <p className="ex-hero-badge">
          <span className="ex-hero-dot" aria-hidden="true" />
          {cfg.examHi} • परीक्षा {cfg.dateLongHi}
        </p>
        <h2 id="hero-h" className="mt-4 max-w-4xl text-3xl font-extrabold leading-tight text-white sm:text-5xl">
          {cfg.label} की तैयारी,{" "}
          <span className="ex-hero-shine">असली परीक्षा के पैटर्न पर</span>
        </h2>
        <p className="mt-3 max-w-2xl text-base text-blue-100 sm:text-lg">
          {cfg.packHi ?? `${S.total} फुल टेस्ट`}, टाइमर, तुरंत रिज़ल्ट और हर प्रश्न की व्याख्या।{" "}
          <span className="text-blue-200/90">Exam-pattern mock tests with timer, instant result and explanations.</span>
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {a.ready && a.loggedIn ? (
            <a href="#tests" className="ex-hero-cta">
              टेस्ट सीरीज़ देखें (View tests) →
            </a>
          ) : (
            <a href={login} className="ex-hero-cta">
              रजिस्टर करें, Test 1 शुरू करें (Register &amp; start) →
            </a>
          )}
        </div>
        <p className="mt-2 text-xs text-blue-200">सिर्फ़ ईमेल से 1 मिनट में रजिस्ट्रेशन। Register with your email in 1 minute.</p>

        {left ? (
          <div className="mt-7 inline-flex items-stretch gap-2" role="timer" aria-label={`${d} days left`}>
            {[
              [d, "दिन / Days"],
              [h, "घंटे / Hrs"],
              [m, "मिनट / Min"],
            ].map(([v, l]) => (
              <div key={l} className="ex-hero-time">
                <b className="block text-2xl leading-none sm:text-3xl">{String(v).padStart(2, "0")}</b>
                <small className="mt-1 block text-[11px] opacity-80">{l}</small>
              </div>
            ))}
            <p className="ml-1 self-center text-xs leading-snug text-blue-100">
              परीक्षा तक
              <br />
              time left
            </p>
          </div>
        ) : null}

        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(([v, hi, en]) => (
            <li key={hi} className="ex-hero-stat">
              <b className="block text-2xl font-extrabold text-white sm:text-3xl">{v}</b>
              <span className="block text-sm font-semibold text-blue-50">{hi}</span>
              <span className="block text-xs text-blue-200">{en}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
