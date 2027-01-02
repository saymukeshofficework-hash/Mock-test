import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "RPF Constable Mock Test in Hindi — Free Test 1, 25 Tests",
  description:
    "RPF कांस्टेबल के 25 फुल मॉक टेस्ट — हर टेस्ट 120 प्रश्न · 90 मिनट: सामान्य जागरूकता, अंकगणित, रीजनिंग, हिंदी/English। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full mock tests for RPF Constable: 120 questions each, Test 1 free, the rest ₹99.",
  path: "/rpf-constable-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="rrbrpf" />
      <SeriesGuide id="rrbrpf" name="RPF कांस्टेबल" official="rrbapply.gov.in" links={[{ href: "/rrb-group-d-mock-tests", label: "RRB ग्रुप D मॉक टेस्ट" }, { href: "/rrb-alp-mock-tests", label: "RRB ALP मॉक टेस्ट" }]} />
    </>
  );
}
