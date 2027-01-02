"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Plain links to every test series, so visitors and search engines can reach each page from any other.
const GROUPS: [string, [string, string][]][] = [
  ["MP पुलिस और विभागीय (MP Police)", [
    ["mp-police-constable-gd", "MP पुलिस आरक्षक जी.डी."],
    ["mp-police-driver", "MP पुलिस आरक्षक चालक"],
    ["mp-police-si", "MP पुलिस SI"],
    ["mp-police-subedar-asi", "MP सूबेदार / ASI"],
    ["mp-naib-tehsildar", "MP नायब तहसीलदार"],
  ]],
  ["MPPSC और MP ESB", [
    ["mppsc-prelims", "MPPSC प्रारंभिक"],
    ["mppsc-csat", "MPPSC CSAT"],
    ["mp-high-court-assistant-grade-3", "MP हाई कोर्ट सहायक ग्रेड-3"],
    ["group4-assistant-grade-3", "MP समूह-4 सहायक ग्रेड-3"],
    ["mp-mahila-supervisor", "MP महिला सुपरवाइज़र"],
    ["mp-panchayat-sachiv", "MP पंचायत सचिव"],
    ["mp-grameen-bank", "MP ग्रामीण बैंक"],
    ["mp-forest-guard-jail-prahari", "MP वनरक्षक / जेल प्रहरी"],
    ["mp-abkari-arakshak", "MP आबकारी आरक्षक"],
    ["mp-krishi-vistar-adhikari", "MP कृषि विस्तार अधिकारी"],
    ["mp-sub-engineer-civil", "MP उप यंत्री सिविल"],
    ["mp-staff-nurse", "MP स्टाफ नर्स"],
    ["mp-pnst", "MP PNST"],
  ]],
  ["शिक्षक पात्रता (TET / NET)", [
    ["tet", "MP TET"],
    ["mp-tet-varg-2", "MP TET वर्ग-2"],
    ["mp-tet-varg-3", "MP TET वर्ग-3"],
    ["uptet", "UPTET"],
    ["ctet-paper-1", "CTET पेपर 1"],
    ["ctet-paper-2-maths-science", "CTET पेपर 2 गणित-विज्ञान"],
    ["ctet-paper-2-social-studies", "CTET पेपर 2 सामाजिक अध्ययन"],
    ["ugc-net-paper-1", "UGC NET पेपर 1"],
    ["ugc-net-english", "UGC NET English"],
    ["navodaya-class-6", "नवोदय कक्षा 6"],
  ]],
  ["SSC और रेलवे", [
    ["ssc-gd", "SSC GD"],
    ["ssc-cgl", "SSC CGL"],
    ["ssc-chsl", "SSC CHSL"],
    ["ssc-mts", "SSC MTS"],
    ["rrb-ntpc-graduate", "RRB NTPC ग्रेजुएट"],
    ["rrb-ntpc-undergraduate", "RRB NTPC 10+2"],
    ["rrb-group-d", "RRB ग्रुप D"],
    ["rrb-alp", "RRB ALP"],
    ["rrb-station-master", "RRB स्टेशन मास्टर"],
    ["rrb-paramedical", "RRB पैरामेडिकल"],
    ["rpf-constable", "RPF कांस्टेबल"],
  ]],
];

export function AllSeriesLinks() {
  const path = (usePathname() ?? "").replace(/\/$/, "");
  if (!path.endsWith("-mock-tests") && path !== "/test-series") return null;
  return (
    <nav aria-label="सभी टेस्ट सीरीज़" className="container-page pb-28 sm:pb-12">
      <div className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-900">सभी टेस्ट सीरीज़ (All test series)</h2>
        {GROUPS.map(([title, items]) => (
          <div key={title} className="mt-4">
            <h3 className="text-sm font-bold text-ink-700">{title}</h3>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {items.filter(([slug]) => path !== `/${slug}-mock-tests`).map(([slug, label]) => (
                <li key={slug}>
                  <Link prefetch={false} href={`/${slug}-mock-tests`} className="font-medium text-brand-600 underline underline-offset-2">{label} मॉक टेस्ट</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
