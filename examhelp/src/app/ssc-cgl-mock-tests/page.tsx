import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "SSC CGL Tier-I Mock Test — 25 Full Tests (Hindi/English)",
  description:
    "SSC CGL टियर-1 के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 200 अंक, हर खंड का अलग 15 मिनट का टाइमर: रीजनिंग, सामान्य जागरूकता, गणित, अंग्रेज़ी। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full SSC CGL Tier-I mock tests with 15-minute sectional timers: Test 1 free, the rest ₹99.",
  path: "/ssc-cgl-mock-tests",
});
export default function Page() {
  return <MockTestList series="ssccgl" />;
}
