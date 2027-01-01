import { NtLanding } from "@/components/landing/NtLanding";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Naib Tehsildar Mock Test 2027 — 25 Full Tests (Hindi/English)",
  description:
    "MP नायब तहसीलदार विभागीय परीक्षा के 25 फुल मॉक टेस्ट — हर टेस्ट 200 प्रश्न (प्रश्नपत्र I + II), भू-राजस्व संहिता 1959, RBC, सेवा नियम, हिंदी/English व्याख्या सहित। 25 full mock tests for the MP Naib Tehsildar departmental exam.",
  path: "/mp-naib-tehsildar-mock-tests",
  image: "/og/mp-naib-tehsildar-mock-tests.png",
});

export default function Page() {
  return <NtLanding />;
}
