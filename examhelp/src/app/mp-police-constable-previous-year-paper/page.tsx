import { InfoPage } from "@/components/landing/InfoPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Police Constable Previous Year Question Paper (पुराने पेपर)",
  description: "MP पुलिस आरक्षक परीक्षा 2020 का आधिकारिक प्रश्नपत्र (MPESB) और पुराने प्रश्नपत्रों का आधिकारिक पेज, साथ में अभ्यास के मॉक टेस्ट।",
  path: "/mp-police-constable-previous-year-paper",
});

// Links checked on 1 Jan 2027: only the 2020 file opened on esb.mp.gov.in.
export default function Page() {
  return (
    <InfoPage
      h1="MP Police Constable Previous Year Question Paper (पुराने प्रश्नपत्र)"
      answer="MPESB की वेबसाइट से 2020 का आरक्षक भर्ती प्रश्नपत्र डाउनलोड कर सकते हैं। 1 जनवरी 2027 को जाँचने पर उसी वेबसाइट के 2023 और 2025 वाले लिंक नहीं खुल रहे थे।"
      sources={[
        { label: "2020 का प्रश्नपत्र, MPESB (बड़ी PDF, लगभग 328 MB)", url: "https://esb.mp.gov.in/Old_Question_Papers/OLD_Qestion_EDQT/PCRT/PCRT_2020_ALL.pdf" },
        { label: "MPESB पुराने प्रश्नपत्र पेज", url: "https://esb.mp.gov.in/Old_Question_Papers/old_question_papers.htm" },
      ]}
      cta={{ href: "/mp-police-constable-gd-mock-tests/", label: "मॉक टेस्ट 1 शुरू करें (Start Test 1)", text: "पुराना पेपर देखने के बाद 2026 के पैटर्न पर समय बाँधकर अभ्यास करें। हमारे टेस्ट अभ्यास पेपर हैं, आधिकारिक प्रश्नपत्र नहीं।" }}
      faqs={[
        { q: "क्या पुराने पेपर से 2026 की तैयारी हो सकती है? (Are old papers enough?)", a: "पुराने पेपर से प्रश्नों का स्तर समझ आता है। पाठ्यक्रम और पैटर्न 2026 की नियम पुस्तिका से ही देखें। Use old papers for the level; follow the 2026 rule book for syllabus and pattern." },
        { q: "TETTESTHUB के टेस्ट क्या पुराने प्रश्नपत्र हैं? (Are your tests old papers?)", a: "नहीं, ये अभ्यास पेपर हैं। No, they are practice papers." },
      ]}
      links={[
        { href: "/mp-police-constable-syllabus/", label: "MP Police Constable syllabus" },
        { href: "/mp-police-constable-gd-mock-tests/", label: "MP Police Constable मॉक टेस्ट" },
      ]}
    />
  );
}
