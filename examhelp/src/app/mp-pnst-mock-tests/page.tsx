import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP PNST Mock Test in Hindi — Free Test 1, 25 Tests",
  description:
    "MP PNST (प्री नर्सिंग सिलेक्शन टेस्ट) के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट (ESB 2026 पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP PNST mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-pnst-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="pnst" />
      <SeriesGuide id="pnst" name="MP PNST" official="esb.mp.gov.in" links={[{ href: "/mp-staff-nurse-mock-tests", label: "MP स्टाफ नर्स मॉक टेस्ट" }]} />
    </>
  );
}
