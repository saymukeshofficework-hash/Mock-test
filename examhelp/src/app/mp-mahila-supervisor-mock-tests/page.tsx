import { MsupLanding } from "@/components/landing/MsupLanding";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "MP महिला सुपरवाइज़र टेस्ट सीरीज़ | Mahila Supervisor Test Series, Test 1 Free",
  description: "महिला पर्यवेक्षक के 25 full mock tests, हर test में 200 प्रश्न। Test 1 free, बाकी ₹99 में।",
  path: "/mp-mahila-supervisor-mock-tests",
});

export default function Page() {
  return <MsupLanding />;
}
