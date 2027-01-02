import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "SSC CHSL Mock Test in Hindi — Free Test 1, 25 Full Tests",
  description:
    "SSC CHSL टियर-1 के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 200 अंक, हर खंड का अलग 15 मिनट का टाइमर, हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full SSC CHSL Tier-I mock tests with sectional timers: Test 1 free, the rest ₹99.",
  path: "/ssc-chsl-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="sscchsl" />
      <SeriesGuide id="sscchsl" name="SSC CHSL टियर-1" official="ssc.gov.in" links={[{ href: "/ssc-cgl-mock-tests", label: "SSC CGL मॉक टेस्ट" }, { href: "/ssc-mts-mock-tests", label: "SSC MTS मॉक टेस्ट" }, { href: "/ssc-gd-mock-tests", label: "SSC GD मॉक टेस्ट" }]} />
    </>
  );
}
