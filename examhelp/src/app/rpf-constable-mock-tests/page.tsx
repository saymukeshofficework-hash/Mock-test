import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "RPF Constable Mock Test — 25 Full Tests (Hindi/English)",
  description:
    "RPF कांस्टेबल के 25 फुल मॉक टेस्ट — हर टेस्ट 120 प्रश्न · 90 मिनट: सामान्य जागरूकता, अंकगणित, रीजनिंग, हिंदी/English। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full mock tests for RPF Constable: 120 questions each, Test 1 free, the rest ₹99.",
  path: "/rpf-constable-mock-tests",
});
export default function Page() {
  return <MockTestList series="rrbrpf" />;
}
