import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Panchayat Sachiv Mock Test — 25 Full Tests (Hindi/English)",
  description:
    "MP पंचायत सचिव के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट: MP GK, सामान्य हिंदी, गणित-रीजनिंग, कम्प्यूटर, पंचायती राज व ग्रामीण अर्थव्यवस्था, हिंदी/English में व्याख्या सहित। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full mock tests for MP Panchayat Sachiv: 100 questions each, Test 1 free, the rest ₹99.",
  path: "/mp-panchayat-sachiv-mock-tests",
});
export default function Page() {
  return <MockTestList series="psachiv" />;
}
