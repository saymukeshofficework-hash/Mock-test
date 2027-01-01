import { NtLanding } from "@/components/landing/NtLanding";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Naib Tehsildar विभागीय परीक्षा Mock Test 2027",
  description:
    "MP Naib Tehsildar की तैयारी: 25 full mock test, हिंदी-English में, व्याख्या के साथ। परीक्षा 10 जनवरी 2027। Test 1 से शुरू करें।",
  path: "/mp-naib-tehsildar-mock-tests",
  image: "/og/mp-naib-tehsildar-mock-tests.png",
});

export default function Page() {
  return <NtLanding />;
}
