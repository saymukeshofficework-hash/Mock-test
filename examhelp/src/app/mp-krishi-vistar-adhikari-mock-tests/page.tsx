import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Krishi Vistar Adhikari Mock Test — Free Test 1 (AEO)",
  description:
    "MP कृषि विस्तार अधिकारी (समूह-2 उप समूह-1) के 25 फुल मॉक टेस्ट — हर टेस्ट 200 प्रश्न · 180 मिनट (ESB पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP AEO mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-krishi-vistar-adhikari-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="g2aeo" />
      <SeriesGuide id="g2aeo" name="MP कृषि विस्तार अधिकारी" official="esb.mp.gov.in" links={[{ href: "/group4-assistant-grade-3-mock-tests", label: "MP समूह-4 सहायक ग्रेड-3 मॉक टेस्ट" }]} />
    </>
  );
}
