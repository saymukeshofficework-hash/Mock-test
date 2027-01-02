import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "RRB ALP Mock Test in Hindi — Free Test 1 (CBT-1)",
  description:
    "RRB ALP (सहायक लोको पायलट) CBT-1 के 25 फुल मॉक टेस्ट — हर टेस्ट 75 प्रश्न · 60 मिनट: गणित, मानसिक क्षमता, सामान्य विज्ञान, हिंदी/English। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full mock tests for RRB ALP CBT-1 (CEN 01/2026 pattern): 75 questions each, Test 1 free, the rest ₹99.",
  path: "/rrb-alp-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="rrbalp" />
      <SeriesGuide id="rrbalp" name="RRB ALP CBT-1" official="rrbapply.gov.in" links={[{ href: "/rrb-group-d-mock-tests", label: "RRB ग्रुप D मॉक टेस्ट" }, { href: "/rpf-constable-mock-tests", label: "RPF कांस्टेबल मॉक टेस्ट" }]} />
    </>
  );
}
