import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Abkari Arakshak (Excise Constable) Mock Test — 25 Full Tests (Hindi/English)",
  description:
    "MP आबकारी आरक्षक के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट (ESB पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP Excise Constable mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-abkari-arakshak-mock-tests",
});
export default function Page() {
  return <MockTestList series="abkari" />;
}
