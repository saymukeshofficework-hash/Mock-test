import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "RRB Nursing Superintendent Mock Test — Free Test 1",
  description:
    "RRB पैरामेडिकल (नर्सिंग सुपरिंटेंडेंट) के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 90 मिनट, हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full RRB Paramedical Nursing Superintendent mock tests (CEN 05/2026 pattern): Test 1 free, the rest ₹99.",
  path: "/rrb-paramedical-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="rrbpara" />
      <SeriesGuide id="rrbpara" name="RRB पैरामेडिकल" official="rrbapply.gov.in" links={[{ href: "/mp-staff-nurse-mock-tests", label: "MP स्टाफ नर्स मॉक टेस्ट" }, { href: "/rrb-group-d-mock-tests", label: "RRB ग्रुप D मॉक टेस्ट" }]} />
    </>
  );
}
