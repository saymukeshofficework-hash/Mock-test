import { SeriesGuide } from "@/components/landing/SeriesGuide";
import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "SSC MTS Mock Test in Hindi — Free Test 1, 25 Full Tests",
  description:
    "SSC MTS practice papers on the latest available exam pattern. Test 1 free; 90 questions in two 45-minute sessions, with bilingual questions, answers and explanations.",
  path: "/ssc-mts-mock-tests",
});

export default function Page() {
  return (
    <>
      <MockTestList series="sscmts" />
      <SeriesGuide id="sscmts" name="SSC MTS" official="ssc.gov.in" links={[{ href: "/ssc-gd-mock-tests", label: "SSC GD मॉक टेस्ट" }, { href: "/ssc-chsl-mock-tests", label: "SSC CHSL मॉक टेस्ट" }]} />
    </>
  );
}
