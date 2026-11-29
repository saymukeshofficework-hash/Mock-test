import { MockTestList } from "@/components/mock/MockTestList";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "SSC MTS Mock Tests — 25 Bilingual Practice Papers",
  description:
    "SSC MTS practice papers on the latest available exam pattern. Test 1 free; 90 questions in two 45-minute sessions, with bilingual questions, answers and explanations.",
  path: "/ssc-mts-mock-tests",
});

export default function Page() {
  return <MockTestList series="sscmts" />;
}
