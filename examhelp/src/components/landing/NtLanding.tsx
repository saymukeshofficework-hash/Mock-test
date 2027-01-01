"use client";

import { useState } from "react";
import Link from "next/link";
import { MetaLeadOnRegister } from "@/components/layout/MetaLeadOnRegister";
import { useAccount, useLeft } from "@/components/landing/GdLanding";
import { MockTestList } from "@/components/mock/MockTestList";
import { JsonLd } from "@/components/ui/Primitives";
import { EXAM_LANDINGS } from "@/data/examLandings";
import { MOCK_SERIES } from "@/data/mockTests";

// MP Naib Tehsildar departmental exam landing (owner approved the design, 29 Dec 2026).
// Answer first, test series at top / middle / bottom, one sample question from the free Test 1.
const CFG = EXAM_LANDINGS.nt;
const S = MOCK_SERIES.nt;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const TEST1 = `${BASE}${S.enginePath}?t=01&lang=hi`;
const PAGE = `/examhelp${CFG.path}`;

const PAPERS: [string, [string, number][]][] = [
  ["प्रश्नपत्र 1 (Paper I)", [["सामान्य ज्ञान, म.प्र. सहित (GK)", 25], ["तार्किक क्षमता (Reasoning)", 15], ["हिंदी (Hindi)", 15], ["कंप्यूटर (Computer)", 15], ["अंग्रेज़ी (English)", 10], ["गणित (Maths)", 10], ["विज्ञान (Science)", 10]]],
  ["प्रश्नपत्र 2 (Paper II)", [["शासकीय सेवा नियम (Service Rules)", 30], ["भू-राजस्व संहिता 1959 (Land Revenue Code)", 25], ["राजस्व शब्दावली (Revenue Terms)", 20], ["राजस्व पुस्तक परिपत्र (RBC)", 15], ["भू-अभिलेख नियमावली (Land Records Manual)", 10]]],
];

const FAQS = [
  { q: "परीक्षा कब है? (When is the exam?)", a: "10 जनवरी 2027 (MPESB सूचना दिनांक 11.11.2026)। अंतिम तिथि esb.mp.gov.in पर देख लें। The exam is on 10 January 2027; check esb.mp.gov.in for the final date." },
  { q: "नायब तहसीलदार परीक्षा का admit card कहाँ से डाउनलोड करें? (Admit card)", a: "MPESB की आधिकारिक वेबसाइट esb.mp.gov.in से। जारी होने की तारीख और निर्देश वहीं देखें। Download it from the official MPESB website esb.mp.gov.in." },
  { q: "पैसे कैसे दें? (How to pay?)", a: `UPI, card या net banking से, Razorpay पर। एक बार ₹${S.price}। One payment of ₹${S.price} by UPI, card or net banking.`, sale: true },
  { q: "फ़ोन बदल गया तो? (New phone?)", a: "Payment ID से दूसरे फ़ोन या computer पर टेस्ट खोल सकते हैं। Use your Payment ID to open the tests on another device.", sale: true },
];

const SAMPLE = ["1 जुलाई (1 July)", "1 अप्रैल (1 April)", "1 जनवरी (1 January)", "1 अक्टूबर (1 October)"];

function SampleQuestion() {
  const [picked, setPicked] = useState<number | null>(null);
  const tone = (i: number) =>
    picked === null ? "border-ink-200 text-ink-900" : i === 0 ? "border-success-700 bg-success-50 text-success-700" : i === picked ? "border-danger-700 text-danger-700" : "border-ink-200 text-ink-700";
  return (
    <section aria-labelledby="nt-q-h">
      <h2 id="nt-q-h" className="text-lg font-bold text-brand-900">पहले एक सवाल हल करके देखें (Try one question)</h2>
      <div className="card mt-3 p-4">
        <p className="text-sm text-ink-500">Test 1 से · भू-राजस्व संहिता 1959</p>
        <p className="mt-2 font-bold text-ink-900">धारा 2(1)(ग) के अनुसार &apos;कृषि वर्ष&apos; किस दिन से शुरू होता है (जब तक राज्य सरकार कोई दूसरा दिन तय न करे)?</p>
        {SAMPLE.map((o, i) => (
          <button key={o} type="button" onClick={() => setPicked(i)} aria-pressed={picked === i} className={`mt-2 block w-full rounded-lg border bg-surface px-3 py-2.5 text-left ${tone(i)}`}>
            {o}
          </button>
        ))}
        {picked !== null ? (
          <p role="status" className="mt-3 rounded-lg bg-brand-50 px-3 py-2.5 text-sm text-ink-700">
            <b>सही उत्तर: 1 जुलाई।</b> संहिता की धारा 2(1)(ग): कृषि वर्ष 1 जुलाई से, या राज्य सरकार की अधिसूचित तारीख से शुरू होता है।
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function NtLanding() {
  const a = useAccount(CFG);
  const left = useLeft(CFG);
  const [listOpen, setListOpen] = useState<boolean | null>(null);
  const loggedIn = a.ready && a.loggedIn;
  const unlocked = a.ready && a.unlocked;
  // Never send a signed-in student to login.html: that page clears the session.
  const test1Href = loggedIn ? TEST1 : `/login.html?next=${encodeURIComponent(TEST1)}`;
  const open = listOpen ?? loggedIn;

  const openList = () => {
    setListOpen(true);
    window.setTimeout(() => {
      const btn = document.getElementById("series-unlock-btn") as HTMLButtonElement | null;
      if (btn && loggedIn && !unlocked) {
        btn.scrollIntoView({ block: "center" });
        btn.click();
      } else document.getElementById("nt-list")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  return (
    <div className={`theme-${CFG.theme}`}>
      <MetaLeadOnRegister />
      <div className="mx-auto max-w-xl space-y-8 px-4 pb-28 pt-6 sm:pb-12">
        <header>
          <p className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-bold text-brand-800">
            परीक्षा {CFG.dateLongHi}
            {left ? ` · ${Math.ceil(left / 864e5)} दिन बाकी (days left)` : ""}
          </p>
          <h1 className="mt-3 text-2xl font-extrabold leading-snug text-brand-900 sm:text-3xl">
            नायब तहसीलदार विभागीय परीक्षा: {S.total} मॉक टेस्ट
          </h1>
          <p className="mt-1 text-sm text-ink-500">MP Naib Tehsildar Departmental Exam: {S.total} Mock Tests</p>
          <p className="mt-2 text-ink-700">पटवारी, RI और लिपिक साथियों के लिए। दोनों प्रश्नपत्र, हिंदी और English में, हर प्रश्न की व्याख्या।</p>
          <p className="mt-2 font-bold text-ink-900">
            Test 1 फ्री<span data-sale>। बाकी {S.total - 1} टेस्ट ₹{S.price} में, एक बार</span>।
          </p>

          <div className="mt-4 overflow-hidden rounded-xl border-2 border-brand-600">
            <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-4 py-3">
              <p>
                <b className="block text-ink-900">Test 1 · फ्री (Free)</b>
                <span className="text-sm text-ink-500">200 प्रश्न · 240 मिनट · email से register करें</span>
              </p>
              <a href={test1Href} className="btn-primary whitespace-nowrap">शुरू करें (Start)</a>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p>
                <b className="block text-ink-900">Test 2 से {S.total}</b>
                <span className="text-sm text-ink-500">
                  {S.total - 1} पूरे टेस्ट
                  {unlocked ? " · अनलॉक है ✓" : <span data-sale> · ₹{S.price}</span>}
                </span>
              </p>
              {loggedIn || unlocked ? (
                <button type="button" onClick={openList} className="btn-outline whitespace-nowrap">खोलें (Open)</button>
              ) : (
                <a href={`/login.html?next=${encodeURIComponent(PAGE)}`} className="btn-outline whitespace-nowrap">खोलें (Open)</a>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-ink-500">समय कम है? पूरा टेस्ट न दें, एक बार में एक प्रश्नपत्र दें: 100 प्रश्न, 120 मिनट।</p>
        </header>

        <SampleQuestion />

        <section aria-labelledby="nt-pat-h">
          <h2 id="nt-pat-h" className="text-lg font-bold text-brand-900">परीक्षा का pattern (Exam pattern)</h2>
          <p className="mt-2 text-sm text-ink-700">{S.neg.hi}</p>
          <p className="mt-1 text-sm text-ink-500">{S.neg.en}</p>
          {PAPERS.map(([title, rows]) => (
            <table key={title} className="mt-3 w-full text-sm text-ink-900">
              <thead>
                <tr className="border-b border-ink-200">
                  <th scope="col" className="py-2 text-left">{title}</th>
                  <th scope="col" className="w-16 py-2 text-right">प्रश्न</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, count]) => (
                  <tr key={name} className="border-b border-ink-200">
                    <td className="py-1.5">{name}</td>
                    <td className="py-1.5 text-right">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </section>

        <section id="nt-list" aria-labelledby="nt-list-h">
          <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-brand-600 px-4 py-3">
            <div>
              <h2 id="nt-list-h" className="font-bold text-ink-900">{S.total} मॉक टेस्ट (Mock tests)</h2>
              <p className="text-sm text-ink-500">
                Test 1 फ्री<span data-sale>, बाकी ₹{S.price} में एक बार</span>
              </p>
            </div>
            <a href={test1Href} className="btn-primary whitespace-nowrap">Test 1 दें</a>
          </div>
          <details
            open={open}
            className="mt-3"
            onToggle={(e) => {
              const now = e.currentTarget.open;
              if (now !== open) setListOpen(now);
            }}
          >
            <summary className="cursor-pointer font-bold text-brand-700">सभी {S.total} टेस्ट देखें (See all tests)</summary>
            <div className="-mx-4">
              <MockTestList series="nt" bare />
            </div>
          </details>
        </section>

        <section aria-labelledby="nt-in-h">
          <h2 id="nt-in-h" className="text-lg font-bold text-brand-900">पैक में क्या है (What&apos;s inside)</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-700">
            <li>{S.total} टेस्ट, हर टेस्ट में दोनों प्रश्नपत्र</li>
            <li>परीक्षा जैसा timer, तुरंत result</li>
            <li>हर प्रश्न की व्याख्या</li>
            <li>mobile पर, कभी भी</li>
          </ul>
          <p className="mt-2 text-sm text-ink-500">ये हमारी team के बनाए अभ्यास पेपर हैं, पिछले वर्षों के या सरकारी प्रश्नपत्र नहीं। These are our own practice papers, not official or previous-year papers.</p>
        </section>

        <section aria-labelledby="nt-faq-h">
          <h2 id="nt-faq-h" className="text-lg font-bold text-brand-900">आपके सवाल (FAQ)</h2>
          {FAQS.map((f) => (
            <details key={f.q} {...(f.sale ? { "data-sale": "" } : {})} className="border-b border-ink-200 py-3">
              <summary className="cursor-pointer font-bold text-ink-900">{f.q}</summary>
              <p className="mt-2 text-ink-700">{f.a}</p>
            </details>
          ))}
        </section>

        <section aria-labelledby="nt-end-h">
          <h2 id="nt-end-h" className="text-lg font-bold text-brand-900">10 जनवरी से पहले Test 1 दें</h2>
          <a href={test1Href} className="btn-primary mt-3 w-full">फ्री Test 1 शुरू करें (Start free Test 1)</a>
          <p className="mt-2 text-sm text-ink-500">निजी अभ्यास website है, सरकारी नहीं। A private practice site, not a government one.</p>
        </section>

        <nav aria-label="ज़रूरी लिंक (Useful links)" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {[
            { href: "/exams/mp-nayab-tahsildar-2026/", label: "परीक्षा की पूरी जानकारी" },
            { href: "/exam-calendar/", label: "परीक्षा कैलेंडर" },
            { href: "/current-affairs/", label: "करंट अफेयर्स" },
            { href: "/test-series/", label: "सभी टेस्ट सीरीज़" },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="font-medium text-brand-600 underline underline-offset-2">{l.label}</Link>
          ))}
        </nav>
      </div>

      {a.ready && !unlocked ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-surface px-4 py-2.5 sm:hidden">
          <a href={test1Href} className="btn-primary w-full">फ्री Test 1 शुरू करें</a>
        </div>
      ) : null}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </div>
  );
}
