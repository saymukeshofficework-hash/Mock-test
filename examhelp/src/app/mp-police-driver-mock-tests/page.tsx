import { ExamLanding } from "@/components/landing/ExamLanding";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP Police Driver Mock Test 2026 हिंदी में | परीक्षा 4 जनवरी",
  description:
    "MP Police Driver की तैयारी: 25 full mock test, हिंदी में, व्याख्या के साथ। परीक्षा 4 जनवरी 2027 से। Test 1 से शुरू करें।",
  path: "/mp-police-driver-mock-tests",
});

export default function Page() {
  return <ExamLanding id="pcdr" />;
}
