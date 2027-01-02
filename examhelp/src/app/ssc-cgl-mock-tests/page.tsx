import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "SSC CGL Mock Test in Hindi — Free Test 1, 25 Full Tests",
  description:
    "SSC CGL टियर-1 के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 200 अंक, हर खंड का अलग 15 मिनट का टाइमर: रीजनिंग, सामान्य जागरूकता, गणित, अंग्रेज़ी। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full SSC CGL Tier-I mock tests with 15-minute sectional timers: Test 1 free, the rest ₹99.",
  path: "/ssc-cgl-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="ssccgl" />
      <SeriesGuide id="ssccgl" name="SSC CGL टियर-1" official="ssc.gov.in" links={[{ href: "/ssc-chsl-mock-tests", label: "SSC CHSL मॉक टेस्ट" }, { href: "/ssc-mts-mock-tests", label: "SSC MTS मॉक टेस्ट" }, { href: "/ssc-gd-mock-tests", label: "SSC GD मॉक टेस्ट" }]} />
    </>
  );
}
