import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "RRB Group D Mock Test — 25 Full Tests (Hindi/English)",
  description:
    "RRB ग्रुप D (लेवल-1) के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 90 मिनट: गणित, रीजनिंग, सामान्य विज्ञान, सामान्य जागरूकता, हिंदी/English। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full mock tests for RRB Group D (CEN 09/2025 pattern): 100 questions each, Test 1 free, the rest ₹99.",
  path: "/rrb-group-d-mock-tests",
});
export default function Page() {
  return <MockTestList series="rrbgd" />;
}
