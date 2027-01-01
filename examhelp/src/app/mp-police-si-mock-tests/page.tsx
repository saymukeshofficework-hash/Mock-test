import { SeriesFaq } from "@/components/landing/SeriesFaq";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Police SI Mock Test 2026 in Hindi — Free Test 1, 25 Tests",
  description:
    "MP पुलिस SI / सूबेदार 2026 के 25 फुल मॉक टेस्ट — 15 प्रारंभिक + 10 मुख्य परीक्षा, हर टेस्ट 100 प्रश्न, हिंदी/English में व्याख्या सहित। टेस्ट 1 फ्री, बाकी 24 टेस्ट ₹99 में। 25 full mock tests for MP Police SI/Subedar 2026: Test 1 free, the rest ₹99.",
  path: "/mp-police-si-mock-tests",
});

export default function Page() {
  return (
    <>
      <MockTestList series="mpsi" />
      <SeriesFaq id="mpsi" name="MP Police SI" official="esb.mp.gov.in" />
    </>
  );
}
