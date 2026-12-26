import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Sub Engineer Civil Mock Test — 25 Full Tests, ESB Group-3",
  description:
    "MP उप यंत्री (सिविल) समूह-3 के 25 फुल मॉक टेस्ट — हर टेस्ट 200 प्रश्न · 180 मिनट (ESB पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP Sub Engineer (Civil) mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-sub-engineer-civil-mock-tests",
});
export default function Page() {
  return <MockTestList series="g3civil" />;
}
