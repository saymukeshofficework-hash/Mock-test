import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP TET Varg 3 Mock Test in Hindi — Free Test 1, 25 Tests",
  description:
    "MP TET वर्ग-3 (प्राथमिक शिक्षक पात्रता परीक्षा) के 25 फुल मॉक टेस्ट — हर टेस्ट 150 प्रश्न · 150 मिनट, भाषा-2 अंग्रेज़ी या संस्कृत, हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP TET Varg-3 mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-tet-varg-3-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="tetv3" />
      <SeriesGuide id="tetv3" name="MP TET वर्ग-3" official="esb.mp.gov.in" links={[{ href: "/tet-mock-tests", label: "MP TET मॉक टेस्ट" }, { href: "/mp-tet-varg-2-mock-tests", label: "MP TET वर्ग-2 मॉक टेस्ट" }]} />
    </>
  );
}
