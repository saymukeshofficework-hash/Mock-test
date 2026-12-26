import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Krishi Vistar Adhikari (AEO) Mock Test — 25 Full Tests, Group-2 SG-1",
  description:
    "MP कृषि विस्तार अधिकारी (समूह-2 उप समूह-1) के 25 फुल मॉक टेस्ट — हर टेस्ट 200 प्रश्न · 180 मिनट (ESB पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP AEO mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-krishi-vistar-adhikari-mock-tests",
});
export default function Page() {
  return <MockTestList series="g2aeo" />;
}
