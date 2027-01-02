import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({
  title: "MP Abkari Arakshak Mock Test in Hindi — Free Test 1",
  description:
    "MP आबकारी आरक्षक के 25 फुल मॉक टेस्ट — हर टेस्ट 100 प्रश्न · 120 मिनट (ESB पैटर्न), हर प्रश्न का हल। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full MP Excise Constable mock tests: Test 1 free, the rest ₹99.",
  path: "/mp-abkari-arakshak-mock-tests",
});
export default function Page() {
  return (
    <>
      <MockTestList series="abkari" />
      <SeriesGuide id="abkari" name="MP आबकारी आरक्षक" official="esb.mp.gov.in" links={[{ href: "/mp-police-constable-gd-mock-tests", label: "MP पुलिस आरक्षक जी.डी. मॉक टेस्ट" }, { href: "/mp-forest-guard-jail-prahari-mock-tests", label: "MP वनरक्षक / जेल प्रहरी मॉक टेस्ट" }]} />
    </>
  );
}
