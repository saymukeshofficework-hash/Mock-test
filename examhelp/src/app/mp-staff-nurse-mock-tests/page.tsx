import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Staff Nurse Mock Test — 25 Full Tests, ESB Group-5",
  description:
    "MP स्टाफ नर्स (समूह-5) के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट (ESB पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP Staff Nurse mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-staff-nurse-mock-tests",
});
export default function Page() {
  return <MockTestList series="g5nurse" />;
}
