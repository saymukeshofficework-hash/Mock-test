import { SeriesFaq } from "@/components/landing/SeriesFaq";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Group 4 Mock Test in Hindi — Free Test 1 (Assistant Grade-3)",
  description:
    "MPESB ग्रुप-4 सहायक ग्रेड-3 के 25 मॉक टेस्ट — 100 प्रश्न, 120 मिनट, 6 विषय, हिंदी/English। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99। 25 bilingual mock tests for MPESB Group-4 Assistant Grade-3.",
  path: "/group4-assistant-grade-3-mock-tests",
});

export default function Page() {
  return (
    <>
      <MockTestList series="group4" />
      <SeriesFaq id="group4" name="MP Group 4" official="esb.mp.gov.in" links={[{ href: "/mp-group-4-syllabus/", label: "MP Group 4 syllabus in Hindi" }]} />
    </>
  );
}
