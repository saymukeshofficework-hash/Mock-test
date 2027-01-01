import { InfoPage } from "@/components/landing/InfoPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Group 4 Syllabus in Hindi — सहायक ग्रेड-3 पाठ्यक्रम",
  description: "MPESB समूह-4 (सहायक ग्रेड-3, स्टेनो) परीक्षा का पाठ्यक्रम: एक प्रश्नपत्र, 100 अंक, 6 विषय। 2024 परीक्षा की नियम पुस्तिका के अनुसार।",
  path: "/mp-group-4-syllabus",
});

// Verified on 1 Jan 2027 from the MPESB Group-4 2024 rule book, chapter 4 (page 110).
export default function Page() {
  return (
    <InfoPage
      h1="MP Group 4 Syllabus in Hindi (सहायक ग्रेड-3 पाठ्यक्रम)"
      answer="MPESB समूह-4 परीक्षा में केवल एक प्रश्नपत्र होता है, कुल 100 अंक, छह विषयों से। यह जानकारी 2024 परीक्षा की नियम पुस्तिका से है; नई पुस्तिका आने पर उससे मिला लें।"
      table={{
        head: ["क्रम", "विषय"],
        rows: [
          ["1", "सामान्य ज्ञान"],
          ["2", "सामान्य हिन्दी"],
          ["3", "सामान्य अंग्रेज़ी"],
          ["4", "सामान्य गणित"],
          ["5", "सामान्य कम्प्यूटर ज्ञान"],
          ["6", "सामान्य अभिरुचि"],
        ],
        note: "कुल 100 अंक। स्रोत: MPESB समूह-4 नियम पुस्तिका 2024, अध्याय 4।",
      }}
      sources={[{ label: "MPESB समूह-4 नियम पुस्तिका 2024 (PDF)", url: "https://esb.mp.gov.in/rulebooks/RB_2024/Group4_AG3_2024_Rulebook_updated.pdf" }]}
      cta={{ href: "/group4-assistant-grade-3-mock-tests/", label: "मॉक टेस्ट 1 शुरू करें (Start Test 1)", text: "इन्हीं छह विषयों पर 25 मॉक टेस्ट से अभ्यास करें।" }}
      faqs={[
        { q: "MP Group 4 में कितने प्रश्नपत्र होते हैं? (How many papers?)", a: "एक प्रश्नपत्र, 100 अंक का। One paper of 100 marks." },
        { q: "MP Group 4 में कौन से विषय आते हैं? (Subjects)", a: "सामान्य ज्ञान, हिन्दी, अंग्रेज़ी, गणित, कम्प्यूटर ज्ञान और अभिरुचि। GK, Hindi, English, maths, computer and aptitude." },
      ]}
      links={[
        { href: "/group4-assistant-grade-3-mock-tests/", label: "MP Group 4 मॉक टेस्ट" },
        { href: "/exam-calendar/", label: "परीक्षा कैलेंडर (Exam Calendar)" },
      ]}
    />
  );
}
