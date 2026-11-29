import Link from "next/link";

// Paper picker on the 3 CTET landing pages (owner, 2026-11-29). All 3 open with one ₹99 order (ctet-tests).
const PAPERS = [
  { id: "ctet1", href: "/ctet-paper-1-mock-tests/", hi: "पेपर 1", en: "Paper 1", subHi: "कक्षा 1–5", subEn: "Classes 1–5" },
  { id: "ctet2ms", href: "/ctet-paper-2-maths-science-mock-tests/", hi: "पेपर 2 गणित-विज्ञान", en: "Paper 2 Maths-Science", subHi: "कक्षा 6–8", subEn: "Classes 6–8" },
  { id: "ctet2sst", href: "/ctet-paper-2-social-studies-mock-tests/", hi: "पेपर 2 सामाजिक अध्ययन", en: "Paper 2 Social Studies", subHi: "कक्षा 6–8", subEn: "Classes 6–8" },
];

export function CtetPaperTabs({ active }: { active: string }) {
  return (
    <div className="mx-auto mt-4 w-full max-w-5xl px-4">
      <p className="mb-2 text-sm font-bold text-brand-900">अपना पेपर चुनें (Choose your paper)</p>
      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="CTET papers">
        {PAPERS.map((p) =>
          p.id === active ? (
            <a key={p.id} href="#tests" role="tab" aria-selected="true" className="rounded-xl bg-brand-700 p-2 text-center text-white shadow-md ring-2 ring-brand-700 sm:p-3">
              <span className="block text-xs font-extrabold sm:text-sm">✓ {p.hi}</span>
              <span className="block text-[11px] sm:text-xs">{p.en}</span>
              <span className="block text-[11px] opacity-90 sm:text-xs">{p.subHi} / {p.subEn}</span>
            </a>
          ) : (
            <Link key={p.id} href={p.href} role="tab" aria-selected="false" className="card p-2 text-center hover:shadow-md sm:p-3">
              <span className="block text-xs font-extrabold text-ink-700 sm:text-sm">{p.hi}</span>
              <span className="block text-[11px] text-ink-600 sm:text-xs">{p.en}</span>
              <span className="block text-[11px] text-ink-500 sm:text-xs">{p.subHi} / {p.subEn}</span>
            </Link>
          ),
        )}
      </div>
      <p className="mt-2 text-xs text-ink-500">एक ही अनलॉक से तीनों पेपर के टेस्ट खुलेंगे। One unlock opens all three papers.</p>
    </div>
  );
}
