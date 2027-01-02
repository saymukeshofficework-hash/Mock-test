import { SeriesFaq } from "@/components/landing/SeriesFaq";
import { MOCK_SERIES } from "@/data/mockTests";

// Preparation notes built from the series' own pattern, followed by the FAQ.
export function SeriesGuide({ id, name, official, links }: { id: string; name: string; official: string; links?: { href: string; label: string }[] }) {
  const S = MOCK_SERIES[id];
  const rows = S.rows.hi.map((r) => ({ subject: r[0], count: Number(r[1]) }));
  const total = rows.reduce((n, r) => n + r.count, 0);
  const top = rows.reduce((a, b) => (b.count > a.count ? b : a));
  const uneven = rows.some((r) => r.count !== rows[0].count);
  const negative = !/ऋणात्मक अंकन नहीं/.test(S.neg.hi);
  const steps = [
    "टेस्ट 1 (मुफ़्त) बिना रुके, पूरे समय का टाइमर लगाकर दें। इससे पता चलेगा कि अभी आप कहाँ हैं।",
    "हर गलत और छोड़े हुए प्रश्न का हल पढ़ें और उस विषय को नोट करें।",
    uneven
      ? `सबसे ज़्यादा प्रश्न ${top.subject} से हैं (${total} में से ${top.count}), इसलिए इसकी तैयारी को सबसे ज़्यादा समय दें।`
      : "सभी विषयों से बराबर प्रश्न रखे गए हैं, इसलिए सबसे कमज़ोर विषय से शुरू करें।",
    negative
      ? "इस टेस्ट में गलत उत्तर पर अंक कटते हैं, इसलिए बिना आधार के अंदाज़ा न लगाएँ।"
      : "इस टेस्ट में गलत उत्तर पर अंक नहीं कटते, इसलिए कोई प्रश्न खाली न छोड़ें।",
    "अगला टेस्ट देने से पहले कमज़ोर विषय दोहराएँ और दोनों के स्कोर मिलाएँ।",
  ];
  return (
    <>
      <section aria-labelledby="sg-h" className="container-page pb-6">
        <div className="card p-5 sm:p-6">
          <h2 id="sg-h" className="text-xl font-bold text-brand-900">{name} की तैयारी कैसे करें (How to prepare)</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-700">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-ink-500">परीक्षा की तारीख़, पात्रता और पूरा पाठ्यक्रम {official} पर जाँचें। TETTESTHUB किसी सरकारी संस्था से जुड़ी नहीं है।</p>
        </div>
      </section>
      <SeriesFaq id={id} name={name} official={official} links={links} />
    </>
  );
}
