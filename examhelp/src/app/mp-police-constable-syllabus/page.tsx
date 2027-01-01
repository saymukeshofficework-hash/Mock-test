import { InfoPage } from "@/components/landing/InfoPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Police Constable Syllabus 2026 in Hindi — विषय और अंक",
  description: "MP पुलिस आरक्षक (जी.डी.) 2026 का पाठ्यक्रम: 100 अंक, 3 खंड (40, 30, 30), कक्षा 8 के स्तर के प्रश्न। MPESB नियम पुस्तिका 2026 के अनुसार।",
  path: "/mp-police-constable-syllabus",
});

// Verified on 1 Jan 2027 from the MPESB PCRT (GD) 2026 rule book, chapter 3.
export default function Page() {
  return (
    <InfoPage
      h1="MP Police Constable Syllabus 2026 in Hindi (पाठ्यक्रम)"
      answer="MP पुलिस आरक्षक (जी.डी.) की लिखित परीक्षा में एक प्रश्नपत्र होता है, कुल 100 अंक। सभी प्रश्न म.प्र. माध्यमिक शिक्षा मण्डल की कक्षा 8 के स्तर के होते हैं।"
      table={{
        head: ["खंड", "विषय", "अंक"],
        rows: [
          ["अ", "सामान्य ज्ञान एवं तार्किक ज्ञान", "40"],
          ["ब", "बौद्धिक क्षमता एवं मानसिक अभिरुचि", "30"],
          ["स", "विज्ञान एवं सरल अंक गणित", "30"],
        ],
        note: "कुल 100 अंक। स्रोत: MPESB आरक्षक (जी.डी.) नियम पुस्तिका 2026, अध्याय 3।",
      }}
      sources={[{ label: "MPESB नियम पुस्तिका 2026 (PDF)", url: "https://esb.mp.gov.in/Rulebooks/RB_2026/PCRT_GD_2026_RuleBook_09092026.pdf" }]}
      cta={{ href: "/mp-police-constable-gd-mock-tests/", label: "मॉक टेस्ट 1 शुरू करें (Start Test 1)", text: "इसी पैटर्न पर 50 फुल मॉक टेस्ट से अभ्यास करें।" }}
      faqs={[
        { q: "MP पुलिस कांस्टेबल की लिखित परीक्षा कितने अंकों की है? (Total marks)", a: "100 अंक, तीन खंडों में: 40, 30 और 30 अंक। 100 marks in three sections of 40, 30 and 30." },
        { q: "प्रश्न किस स्तर के होते हैं? (Level of questions)", a: "म.प्र. माध्यमिक शिक्षा मण्डल की कक्षा 8 के स्तर के। Class 8 level of the MP board." },
      ]}
      links={[
        { href: "/mp-police-constable-previous-year-paper/", label: "MP Police Constable पुराने प्रश्नपत्र" },
        { href: "/mp-police-constable-gd-mock-tests/", label: "MP Police Constable मॉक टेस्ट" },
      ]}
    />
  );
}
