import { MockTestList } from "@/components/mock/MockTestList";
import { JsonLd } from "@/components/ui/Primitives";
import { MOCK_SERIES } from "@/data/mockTests";

// MP Mahila Supervisor landing (owner, 29 Dec 2026). Answer first, test series at top / middle / bottom.
// Only facts already true on the site: no exam date, vacancy, age or eligibility until read from the official rulebook.
const S = MOCK_SERIES.msup;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const TEST1 = `${BASE}${S.enginePath}?t=01&lang=hi`;

// Syllabus sections with the topics actually asked in the free Test 1.
const TOPICS: [string, number, string][] = [
  ["पोषण एवं स्वास्थ्य (Nutrition and Health)", 55, "पोषक तत्व और विटामिन, शिशु आहार व स्तनपान, गर्भावस्था देखभाल, टीकाकरण, ICDS और पोषण अभियान, कुपोषण (SAM), सामान्य रोग"],
  ["सामान्य ज्ञान एवं तर्कशक्ति (GK and Reasoning)", 55, "महिला-बाल योजनाएँ (लाड़ली लक्ष्मी, लाड़ली बहना, PMMVY), महिला व बाल कानून, मानव शरीर, कंप्यूटर, गणित, reasoning"],
  ["प्रबंधकीय गुण (Managerial Skills)", 45, "परामर्श पर गद्यांश, सामाजिक विकास और SDG, नेतृत्व, संप्रेषण, सामुदायिक संगठन और स्व-सहायता समूह"],
  ["शिशु की प्रारंभिक देखभाल एवं शिक्षा (ECCE)", 45, "बाल विकास और पियाजे, शाला-पूर्व शिक्षा (NEP 2020), दिव्यांगता व समावेशी शिक्षा, बाल संरक्षण"],
];

const FAQS = [
  { q: "महिला सुपरवाइज़र परीक्षा में कितने प्रश्न आते हैं? (How many questions?)", a: "200 प्रश्न, 200 अंक, 180 मिनट। हर प्रश्न 1 अंक का। 200 questions, 200 marks, 180 minutes, 1 mark each." },
  { q: "क्या negative marking है? (Is there negative marking?)", a: "इस pattern में ऋणात्मक अंकन नहीं है। No negative marking in this pattern." },
  { q: "syllabus में कौन से विषय हैं? (Which subjects?)", a: "पोषण एवं स्वास्थ्य (55), सामान्य ज्ञान एवं तर्कशक्ति (55), प्रबंधकीय गुण (45) और शिशु की प्रारंभिक देखभाल एवं शिक्षा (45)। Four sections: Nutrition and Health, GK and Reasoning, Managerial Skills, ECCE." },
  { q: "क्या टेस्ट हिंदी में हैं? (Are the tests in Hindi?)", a: "हाँ, हिंदी और English दोनों में, हर प्रश्न की व्याख्या के साथ। Yes, in Hindi and English, with an explanation for every question." },
  { q: "योग्यता, उम्र और परीक्षा की तारीख क्या है? (Eligibility, age and exam date?)", a: "ये MPESB की उस भर्ती की नियम पुस्तिका (rulebook) से ही मानें, जो esb.mp.gov.in पर मिलती है। हर भर्ती में ये बदल सकते हैं। Check the MPESB rulebook for that recruitment on esb.mp.gov.in; these can change each time." },
  { q: "पैसे कैसे दें? (How to pay?)", a: `UPI, card या net banking से, Razorpay पर। एक बार ₹${S.price}। One payment of ₹${S.price} by UPI, card or net banking.`, sale: true },
  { q: "फ़ोन बदल गया तो? (New phone?)", a: "Payment ID से दूसरे फ़ोन या computer पर टेस्ट खोल सकते हैं। Use your Payment ID to open the tests on another device.", sale: true },
];

export function MsupLanding() {
  return (
    <div>
      <div className="mx-auto max-w-xl space-y-8 px-4 pb-12 pt-6">
        <header>
          <h1 className="text-2xl font-extrabold leading-snug text-brand-900 sm:text-3xl">MP महिला सुपरवाइज़र (पर्यवेक्षक) टेस्ट सीरीज़</h1>
          <p className="mt-1 text-sm text-ink-500">MP Mahila Supervisor (Paryavekshak) Test Series: {S.total} Mock Tests</p>
          <p className="mt-3 text-ink-700">
            {S.total} फुल मॉक टेस्ट, हर टेस्ट में 200 प्रश्न · 180 मिनट। हिंदी और English, हर प्रश्न की व्याख्या।
          </p>
          <p className="mt-2 font-bold text-ink-900">
            Test 1 फ्री<span data-sale>। बाकी {S.total - 1} टेस्ट ₹{S.price} में, एक बार</span>।
          </p>
          <a href={TEST1} className="btn-primary mt-3 w-full">फ्री Test 1 शुरू करें (Start free Test 1)</a>
          <a href="#msup-list" className="btn-outline mt-2 w-full">सभी {S.total} टेस्ट देखें (See all tests)</a>
        </header>

        <section aria-labelledby="ms-pat-h">
          <h2 id="ms-pat-h" className="text-lg font-bold text-brand-900">महिला पर्यवेक्षक परीक्षा pattern और syllabus</h2>
          <p className="mt-2 text-sm text-ink-700">{S.totalLine.hi} · {S.neg.hi}</p>
          <table className="mt-3 w-full text-sm text-ink-900">
            <thead>
              <tr className="border-b border-ink-200">
                <th scope="col" className="py-2 text-left">विषय (Subject)</th>
                <th scope="col" className="w-16 py-2 text-right">प्रश्न</th>
              </tr>
            </thead>
            <tbody>
              {TOPICS.map(([name, count, topics]) => (
                <tr key={name} className="border-b border-ink-200 align-top">
                  <td className="py-2">
                    <b className="block">{name}</b>
                    <span className="text-ink-500">{topics}</span>
                  </td>
                  <td className="py-2 text-right">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-ink-500">
            विषय के नीचे लिखे topics हमारे फ्री Test 1 के हैं। पूरा सरकारी syllabus भर्ती की नियम पुस्तिका में देखें (<a href="https://esb.mp.gov.in/" className="underline" rel="noopener">esb.mp.gov.in</a>)।
          </p>
        </section>

        <section id="msup-list" aria-labelledby="ms-list-h">
          <h2 id="ms-list-h" className="text-lg font-bold text-brand-900">{S.total} मॉक टेस्ट (Mock tests)</h2>
          <div className="-mx-4">
            <MockTestList series="msup" bare />
          </div>
        </section>

        <section aria-labelledby="ms-faq-h">
          <h2 id="ms-faq-h" className="text-lg font-bold text-brand-900">आपके सवाल (FAQ)</h2>
          {FAQS.map((f) => (
            <details key={f.q} {...(f.sale ? { "data-sale": "" } : {})} className="border-b border-ink-200 py-3">
              <summary className="cursor-pointer font-bold text-ink-900">{f.q}</summary>
              <p className="mt-2 text-ink-700">{f.a}</p>
            </details>
          ))}
        </section>

        <section aria-labelledby="ms-end-h">
          <h2 id="ms-end-h" className="text-lg font-bold text-brand-900">पहले Test 1 देकर देखें</h2>
          <a href={TEST1} className="btn-primary mt-3 w-full">फ्री Test 1 शुरू करें (Start free Test 1)</a>
          <a href="/mahila-supervisor-ebook/" className="mt-3 block text-sm font-medium text-brand-600 underline underline-offset-2">महिला सुपरवाइज़र नोट्स PDF (5000 वन-लाइनर) देखें →</a>
          <p className="mt-2 text-sm text-ink-500">ये हमारे बनाए अभ्यास पेपर हैं, सरकारी या पिछले वर्षों के प्रश्नपत्र नहीं। These are our own practice papers, not official or previous-year papers.</p>
        </section>
      </div>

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
