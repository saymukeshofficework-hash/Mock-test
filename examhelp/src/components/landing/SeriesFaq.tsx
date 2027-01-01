import Link from "next/link";
import { JsonLd } from "@/components/ui/Primitives";
import { MOCK_SERIES } from "@/data/mockTests";

// FAQ and subject list built from the series' own data, so it always matches the tests on the page.
export function SeriesFaq({ id, name, official, links = [] }: { id: string; name: string; official: string; links?: { href: string; label: string }[] }) {
  const S = MOCK_SERIES[id];
  const subjects = S.rows.hi.map((r) => `${r[0]} (${r[1]})`).join("; ");
  const subjectsEn = S.rows.en.map((r) => `${r[0]} (${r[1]})`).join("; ");
  const faqs = [
    {
      q: `${name} का syllabus और विषय क्या हैं? (Syllabus and subjects)`,
      a: `इन मॉक टेस्ट में ये विषय हैं: ${subjects}। पूरा आधिकारिक पाठ्यक्रम ${official} पर देखें। These tests cover: ${subjectsEn}. See ${official} for the official syllabus.`,
    },
    {
      q: `${name} मॉक टेस्ट का पैटर्न क्या है? (Test pattern)`,
      a: `${S.totalLine.hi}। ${S.neg.hi} ${S.totalLine.en}. ${S.neg.en}`,
    },
    {
      q: `${name} का पहला टेस्ट कैसे दें? (How to take Test 1)`,
      a: "रजिस्टर या लॉगिन करें, फिर टेस्ट 1 मुफ़्त दें और तुरंत रिज़ल्ट देखें। Register or log in, take Test 1 free and see your result at once.",
    },
    {
      q: "क्या ये पिछले वर्षों के प्रश्नपत्र हैं? (Are these previous-year papers?)",
      a: "नहीं। ये हमारी टीम के बनाए अभ्यास पेपर हैं, आधिकारिक प्रश्नपत्र नहीं। No, these are practice papers made by our team, not official papers.",
    },
  ];
  return (
    <div className="container-page space-y-6 pb-28 sm:pb-12">
      <section aria-labelledby="sf-h" className="space-y-3">
        <h2 id="sf-h" className="text-xl font-bold text-brand-900">
          अक्सर पूछे जाने वाले प्रश्न (FAQ)
        </h2>
        {faqs.map((f) => (
          <details key={f.q} className="group card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="text-ink-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="px-5 pb-5 text-ink-700">{f.a}</p>
          </details>
        ))}
      </section>
      {links.length ? (
        <nav className="card p-5 sm:p-6">
          <h2 className="text-lg font-bold text-brand-900">ज़रूरी लिंक (Useful links)</h2>
          <ul className="mt-3 space-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="font-medium text-brand-600 underline underline-offset-2">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </div>
  );
}
