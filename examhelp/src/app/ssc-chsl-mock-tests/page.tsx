import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "SSC CHSL Tier-I Mock Test — 25 Full Tests (Hindi/English)",
  description:
    "SSC CHSL टियर-1 के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 200 अंक, हर खंड का अलग 15 मिनट का टाइमर, हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full SSC CHSL Tier-I mock tests with sectional timers: Test 1 free, the rest ₹99.",
  path: "/ssc-chsl-mock-tests",
});
export default function Page() {
  return <MockTestList series="sscchsl" />;
}
