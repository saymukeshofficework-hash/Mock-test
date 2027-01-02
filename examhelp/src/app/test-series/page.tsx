import Link from "next/link";
import { SectionLanding } from "@/components/ui/SectionLanding";
import { dict, tr } from "@/i18n/dictionary";
import { getLang } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Mock Test Series 2027 \u2014 MP Police, MPPSC, ESB, TET, SSC, Railway",
  description: "MPPSC, MP ESB, MP पुलिस, MP TET, CTET, UGC NET, SSC, रेलवे और नवोदय की ऑनलाइन मॉक टेस्ट सीरीज़ एक जगह। Online mock test series for MP and national exams.",
  path: "/test-series",
});

export default async function Page() {
  const lang = await getLang();
  return (
    <>
    <div className="container-page pt-6">
      <Link href="/rrb-ntpc/#grad" className="card mb-4 flex flex-col gap-3 border-2 border-emerald-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">RRB NTPC · Graduate</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "RRB NTPC ग्रेजुएट लेवल — 25 टेस्ट" : "RRB NTPC Graduate Level — 25 tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "हर टेस्ट में 100 प्रश्न · हिंदी/English · 90 मिनट" : "100 questions per test · Hindi/English · 90 minutes"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/rrb-ntpc/#under" className="card mb-4 flex flex-col gap-3 border-2 border-violet-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-violet-700">RRB NTPC · 10+2</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "RRB NTPC 10+2 अंडरग्रेजुएट — 25 टेस्ट" : "RRB NTPC 10+2 Undergraduate — 25 tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "हर टेस्ट में 100 प्रश्न · हिंदी/English · 90 मिनट" : "100 questions per test · Hindi/English · 90 minutes"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-grameen-bank-mock-tests/" className="card mb-4 flex flex-col gap-3 border-2 border-emerald-700 bg-emerald-50/50 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{lang === "hi" ? "सभी 25 टेस्ट मुफ्त" : "All 25 tests free"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "मध्य प्रदेश ग्रामीण बैंक — 25 मॉक टेस्ट" : "Madhya Pradesh Gramin Bank — 25 mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "80 प्रश्न · 45 मिनट · रीजनिंग + संख्यात्मक योग्यता · कोई भुगतान नहीं" : "80 questions · 45 minutes · Reasoning + Numerical Ability · no payment required"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "मुफ्त टेस्ट चुनें →" : "Choose free tests →"}</span>
      </Link>
      <Link href="/ssc-gd-mock-tests/" className="card mb-4 flex flex-col gap-3 border-2 border-orange-600 bg-orange-50/50 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-wide text-orange-700">{lang === "hi" ? "टेस्ट 1 फ्री" : "Test 1 free"}</p><p className="mt-1 text-lg font-extrabold text-brand-900">SSC GD — 25 मॉक टेस्ट</p><p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "80 प्रश्न · 60 मिनट · हिंदी/English · सही +2, गलत −0.25" : "80 questions · 60 minutes · Hindi/English · Correct +2, wrong −0.25"}</p></div><span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-high-court-assistant-grade-3-mock-tests" className="card flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "अभी उपलब्ध" : "Available now"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP हाई कोर्ट सहायक ग्रेड-3 — 25 फुल मॉक टेस्ट" : "MP High Court Assistant Grade-3 — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "हिंदी/English · हर प्रश्न की व्याख्या · टेस्ट 1 फ्री" : "Hindi/English · explanation for every question · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-police-constable-gd-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP पुलिस आरक्षक (जी.डी.) 2026 — 50 फुल मॉक टेस्ट" : "MP Police Constable (GD) 2026 — 50 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "MPESB पैटर्न · हिंदी/English · टेस्ट 1 फ्री" : "MPESB pattern · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-police-subedar-asi-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP पुलिस सूबेदार / ASI 2026 — 25 फुल मॉक टेस्ट" : "MP Police Subedar / ASI 2026 — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "MPESB पैटर्न · हिंदी/English · टेस्ट 1 फ्री" : "MPESB pattern · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-police-driver-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP पुलिस आरक्षक (चालक) 2026 — 25 फुल मॉक टेस्ट" : "MP Police Constable (Driver) 2026 — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "MPESB पैटर्न · हिंदी · टेस्ट 1 फ्री" : "MPESB pattern · Hindi · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/navodaya-class-6-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "नवोदय (JNVST) कक्षा 6 — 15 फुल मॉक टेस्ट" : "Navodaya (JNVST) Class 6 — 15 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "नया पैटर्न (EVS सहित) · हिंदी/English · टेस्ट 1 फ्री" : "New pattern (with EVS) · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-police-si-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP पुलिस SI / सूबेदार 2026 — 25 फुल मॉक टेस्ट" : "MP Police SI / Subedar 2026 — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "प्रारंभिक + मुख्य · हिंदी/English · टेस्ट 1 फ्री" : "Prelims + Mains · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-abkari-arakshak-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP आबकारी आरक्षक — 25 मॉक टेस्ट" : "MP Abkari Arakshak (Excise Constable) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 120 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 120 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-krishi-vistar-adhikari-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP कृषि विस्तार अधिकारी (समूह-2 उप समूह-1) — 25 मॉक टेस्ट" : "MP Agriculture Extension Officer (Group-2 SG-1) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "200 प्रश्न · 180 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "200 Qs · 180 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-sub-engineer-civil-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP उप यंत्री (सिविल) समूह-3 — 25 मॉक टेस्ट" : "MP Sub Engineer (Civil) Group-3 — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "200 प्रश्न · 180 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "200 Qs · 180 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-staff-nurse-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP स्टाफ नर्स (समूह-5) — 25 मॉक टेस्ट" : "MP Staff Nurse (Group-5) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 120 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 120 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-pnst-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP PNST (प्री नर्सिंग सिलेक्शन टेस्ट) — 25 मॉक टेस्ट" : "MP PNST (Pre-Nursing Selection Test) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 120 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 120 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/rrb-paramedical-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "RRB पैरामेडिकल (नर्सिंग सुपरिंटेंडेंट) — 25 मॉक टेस्ट" : "RRB Paramedical (Nursing Superintendent) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 90 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 90 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/ssc-chsl-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "SSC CHSL टियर-1 — 25 फुल मॉक टेस्ट" : "SSC CHSL Tier-I — 25 Full Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 4 × 15 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 4 × 15 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-forest-guard-jail-prahari-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP वनरक्षक, क्षेत्ररक्षक एवं जेल प्रहरी — 25 मॉक टेस्ट" : "MP Forest Guard, Field Guard & Jail Prahari — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 120 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 120 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-tet-varg-3-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP TET वर्ग-3 (प्राथमिक शिक्षक) — 25 मॉक टेस्ट" : "MP TET Varg-3 (Primary Teacher) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "150 प्रश्न · 150 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "150 Qs · 150 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-tet-varg-2-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP TET वर्ग-2 (माध्यमिक शिक्षक) — 25 मॉक टेस्ट" : "MP TET Varg-2 (Middle School Teacher) — 25 Mock Tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "150 प्रश्न · 150 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "150 Qs · 150 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/rrb-alp-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "RRB ALP CBT-1 — 25 फुल मॉक टेस्ट" : "RRB ALP CBT-1 — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "75 प्रश्न · 60 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "75 Qs · 60 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/rrb-group-d-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "RRB ग्रुप D — 25 फुल मॉक टेस्ट" : "RRB Group D — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 90 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 90 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/rpf-constable-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "RPF कांस्टेबल — 25 फुल मॉक टेस्ट" : "RPF Constable — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "120 प्रश्न · 90 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "120 Qs · 90 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/ssc-cgl-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "SSC CGL टियर-1 — 25 फुल मॉक टेस्ट" : "SSC CGL Tier-I — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 4 × 15 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 4 × 15 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-panchayat-sachiv-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP पंचायत सचिव — 25 फुल मॉक टेस्ट" : "MP Panchayat Sachiv — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "100 प्रश्न · 120 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "100 Qs · 120 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-mahila-supervisor-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MP महिला पर्यवेक्षक — 25 फुल मॉक टेस्ट" : "MP Mahila Supervisor — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "200 प्रश्न · 180 मिनट · हिंदी/English · टेस्ट 1 फ्री" : "200 Qs · 180 min · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mp-naib-tehsildar-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "नायब तहसीलदार विभागीय परीक्षा — 25 फुल मॉक टेस्ट" : "Naib Tehsildar departmental exam — 25 full mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "प्रश्नपत्र I + II · हिंदी/English · टेस्ट 1 फ्री" : "Paper I + II · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/ugc-net-paper-1-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "UGC NET — पेपर 1 + अंग्रेज़ी पेपर 2 (25-25 मॉक टेस्ट)" : "UGC NET — Paper 1 + English Paper 2 (25 mock tests each)"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "पेपर 1 हिंदी/English · पेपर 2 अंग्रेज़ी · व्याख्या सहित" : "Paper 1 Hindi/English · Paper 2 English · with explanations"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/uptet-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "UPTET 2026 — पेपर 1 + पेपर 2 (25 मॉक टेस्ट)" : "UPTET 2026 — Paper 1 + Paper 2 (25 mock tests)"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "150 प्रश्न · 150 मिनट · व्याख्या सहित" : "150 questions · 150 minutes · with explanations"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/ctet-paper-1-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "CTET पेपर 1 + पेपर 2 (गणित-विज्ञान, सामाजिक अध्ययन) — 75 मॉक टेस्ट" : "CTET Paper 1 + Paper 2 (Maths-Science, Social Studies) — 75 mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "150 प्रश्न · 150 मिनट · व्याख्या सहित" : "150 questions · 150 minutes · with explanations"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
      <Link href="/mppsc-prelims-mock-tests" className="card mt-4 flex flex-col gap-3 border-2 border-brand-700 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-accent-700">{lang === "hi" ? "नया" : "New"}</p>
          <p className="mt-1 text-lg font-extrabold text-brand-900">{lang === "hi" ? "MPPSC राज्य सेवा प्रारंभिक — 25 मॉक टेस्ट" : "MPPSC State Service Prelims — 25 mock tests"}</p>
          <p className="mt-1 text-sm text-ink-600">{lang === "hi" ? "प्रश्नपत्र-1 (सामान्य अध्ययन) · प्रश्नपत्र-2 जल्द · हिंदी/English · टेस्ट 1 फ्री" : "Paper 1 (General Studies) · Paper 2 coming soon · Hindi/English · Test 1 free"}</p>
        </div>
        <span className="btn-primary shrink-0">{lang === "hi" ? "टेस्ट चुनें →" : "Choose tests →"}</span>
      </Link>
    </div>
    <SectionLanding
      lang={lang}
      path="/test-series"
      title={tr(dict.nav.testSeries, lang)}
      subtitle={tr({ hi: "परीक्षा पैटर्न पर आधारित ऑनलाइन टेस्ट सीरीज़", en: "Online test series built on the real exam pattern" }, lang)}
      message={tr(dict.comingSoon.testSeries, lang)}
      notifySubject="test-series launch"
      categories={[
        { hi: "MPPSC", en: "MPPSC" },
        { hi: "MPESB", en: "MPESB" },
        { hi: "TET", en: "TET" },
        { hi: "पुलिस", en: "Police" },
        { hi: "समूह 1", en: "Group 1" },
        { hi: "समूह 2", en: "Group 2" },
        { hi: "समूह 3", en: "Group 3" },
        { hi: "समूह 4", en: "Group 4" },
        { hi: "शिक्षक", en: "Teacher" },
        { hi: "नर्सिंग", en: "Nursing" },
        { hi: "तकनीकी", en: "Technical" }
      ]}
      officialLinks={[
        
      ]}
    />
    </>
  );
}
