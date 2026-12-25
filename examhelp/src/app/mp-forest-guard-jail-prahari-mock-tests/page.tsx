import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Forest Guard & Jail Prahari Mock Test 2026 — 25 Full Tests (Hindi/English)",
  description:
    "MP वनरक्षक, क्षेत्ररक्षक एवं जेल प्रहरी के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट (ESB 2026 पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP Forest Guard / Jail Prahari mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-forest-guard-jail-prahari-mock-tests",
});
export default function Page() {
  return <MockTestList series="forest" />;
}
