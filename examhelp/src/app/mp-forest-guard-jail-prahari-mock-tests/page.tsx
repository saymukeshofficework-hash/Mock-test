import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Forest Guard & Jail Prahari Mock Test — Free Test 1 in Hindi",
  description:
    "MP वनरक्षक, क्षेत्ररक्षक एवं जेल प्रहरी के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट (ESB 2026 पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP Forest Guard / Jail Prahari mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-forest-guard-jail-prahari-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="forest" />
      <SeriesGuide id="forest" name="MP वनरक्षक / जेल प्रहरी" official="esb.mp.gov.in" links={[{ href: "/mp-police-constable-gd-mock-tests", label: "MP पुलिस आरक्षक जी.डी. मॉक टेस्ट" }, { href: "/mp-abkari-arakshak-mock-tests", label: "MP आबकारी आरक्षक मॉक टेस्ट" }]} />
    </>
  );
}
