import type { GdCfg } from "@/components/landing/GdLanding";

/**
 * GD-style landing pages for test series whose exam date is officially announced.
 * Owner rule (26 Nov 2026): every series with an announced exam date gets one of these.
 *
 * To add a new exam: add one entry below (date + official source + theme), then make the
 * series page render `<ExamLanding id="<series>" />` (see src/app/ctet-paper-1-mock-tests/page.tsx).
 * Date must come from the official notice / calendar (never coaching sites). Mark proposed dates.
 * No "फ्री / Free" words here; price is shown only by the shared buy card (hidden in the app).
 */
export type Theme = "green" | "blue" | "red";

export type ExamLandingCfg = GdCfg & {
  theme: Theme;
  examHi: string; // exam name, Hindi
  examEn: string;
  dateLongHi: string; // full date line, e.g. "12 और 13 दिसंबर 2026"
  dateLongEn: string;
  proposed?: boolean; // official date is "प्रस्तावित" (proposed) only
  tentative?: boolean; // official notice not yet read by us; date from reports quoting it
  tentativeNoteEn?: string; // replaces "Per news reports quoting the official notice" in the FAQ
  sourceHi: string; // official source, as printed on the page
  sourceUrl: string;
  label: string; // short name for the sticky bar
  extraFaqs?: { q: string; a: string }[]; // questions people search for; official facts only
  premium?: boolean; // gradient hero + premium card style (ExamHero)
  packCount?: number; // tests opened by one payment, if more than this series
};

const CTET = {
  theme: "blue" as const,
  examHi: "CTET (22वाँ संस्करण)",
  examEn: "CTET (22nd edition)",
  examAt: "2026-12-12T00:00:00+05:30",
  dateHi: "12–13 दिसंबर",
  dateLongHi: "12 और 13 दिसंबर 2026",
  dateLongEn: "12 and 13 December 2026",
  sourceHi: "CBSE CTET सार्वजनिक सूचना: 22वें संस्करण की परीक्षा तिथियाँ (ctet.nic.in)",
  sourceUrl: "https://ctet.nic.in/",
  packHi: "CTET पेपर 1 + पेपर 2 के सभी 75 टेस्ट",
  packEn: "all 75 CTET Paper 1 + Paper 2 tests",
  label: "CTET",
  premium: true,
  packCount: 75,
};

const NET = {
  theme: "red" as const,
  // Dec 2026 cycle (14–18 + 21 Dec) is over; next cycle June 2027 not notified yet (checked 21 Dec 2026).
  // Date below is an estimate from the June 2026 cycle (22–30 June 2026). Replace once NTA publishes the notice.
  examHi: "UGC NET जून 2027",
  examEn: "UGC NET June 2027",
  examAt: "2027-06-15T00:00:00+05:30",
  dateHi: "जून 2027 (संभावित)",
  dateLongHi: "जून 2027 (संभावित, अधिसूचना अभी नहीं आई)",
  dateLongEn: "June 2027 (expected; not yet notified)",
  tentative: true,
  tentativeNoteEn: "NTA has not yet notified the June 2027 cycle; based on the June 2026 cycle",
  sourceHi: "NTA ने जून 2027 सत्र की सूचना अभी जारी नहीं की है (21.12.2026 तक); पिछले सत्र (जून 2026) के आधार पर संभावित। पुष्टि ugcnet.nta.nic.in पर करें",
  sourceUrl: "https://ugcnet.nta.nic.in/",
  packHi: "पेपर 1 + अंग्रेज़ी पेपर 2 के सभी 50 टेस्ट",
  packEn: "all 50 Paper 1 + English Paper 2 tests",
  label: "UGC NET",
};

const MPPSC = {
  theme: "red" as const,
  examHi: "MPPSC राज्य सेवा प्रारंभिक परीक्षा 2027",
  examEn: "MPPSC State Service Prelims 2027",
  examAt: "2027-02-07T00:00:00+05:30",
  dateHi: "7 फ़रवरी (प्रस्तावित)",
  dateLongHi: "7 फ़रवरी 2027 (प्रस्तावित)",
  dateLongEn: "7 February 2027 (proposed)",
  proposed: true,
  sourceHi: "MPPSC राज्य सेवा परीक्षा 2027 विज्ञापन, दिनांक 24.12.2026 (mppsc.mp.gov.in)",
  sourceUrl: "https://mppsc.mp.gov.in/",
  label: "MPPSC",
  extraFaqs: [
    {
      q: "MPPSC प्रारंभिक परीक्षा का admit card कहाँ से डाउनलोड करें? (Admit card)",
      a: "आयोग की आधिकारिक वेबसाइट mppsc.mp.gov.in से। जारी होने की तारीख और निर्देश वहीं देखें। Download it from the official website mppsc.mp.gov.in.",
    },
    {
      q: "MPPSC Prelims का syllabus हिंदी में क्या है? (Syllabus)",
      a: "प्रश्नपत्र-1 सामान्य अध्ययन (10 इकाइयाँ) और प्रश्नपत्र-2 सामान्य अभिरुचि (CSAT)। पूरा पाठ्यक्रम mppsc.mp.gov.in पर देखें। Paper 1 is General Studies (10 units) and Paper 2 is the General Aptitude Test (CSAT); see mppsc.mp.gov.in for the full syllabus.",
    },
  ],
};

export const EXAM_LANDINGS: Record<string, ExamLandingCfg> = {
  ctet1: { ...CTET, series: "ctet1", path: "/ctet-paper-1-mock-tests/" },
  ctet2ms: { ...CTET, series: "ctet2ms", path: "/ctet-paper-2-maths-science-mock-tests/" },
  ctet2sst: { ...CTET, series: "ctet2sst", path: "/ctet-paper-2-social-studies-mock-tests/" },
  netp1: { ...NET, series: "netp1", path: "/ugc-net-paper-1-mock-tests/" },
  neteng: { ...NET, series: "neteng", path: "/ugc-net-english-mock-tests/" },
  pcdr: {
    series: "pcdr",
    path: "/mp-police-driver-mock-tests/",
    theme: "red",
    examHi: "MP पुलिस आरक्षक (चालक) भर्ती परीक्षा 2026",
    examEn: "MP Police Constable (Driver) Recruitment Test 2026",
    examAt: "2027-01-04T00:00:00+05:30",
    dateHi: "4 जनवरी से",
    dateLongHi: "4 जनवरी 2027 से (प्रतिदिन दो पाली)",
    dateLongEn: "from 4 January 2027 (two shifts a day)",
    sourceHi: "MPESB आरक्षक (चालक) नियम पुस्तिका 2026, दिनांक 07.10.2026 (esb.mp.gov.in)",
    sourceUrl: "https://esb.mp.gov.in/Rulebooks/RB_2026/PCRT_Driver_2026_rulebook_07102026.pdf",
    label: "MP Driver",
    extraFaqs: [
      {
        q: "MP Police Driver का admit card और result कहाँ मिलेगा? (Admit card and result)",
        a: "MPESB की आधिकारिक वेबसाइट esb.mp.gov.in पर। जारी होने की तारीख और निर्देश वहीं देखें। Both are published on the official MPESB website esb.mp.gov.in.",
      },
      {
        q: "MP Police Driver mock test हिंदी में कहाँ दें? (Mock test in Hindi)",
        a: "इसी पेज पर 25 फुल मॉक टेस्ट हैं, प्रश्न हिंदी में और व्याख्या के साथ। Test 1 रजिस्टर करके मुफ़्त दें। 25 full mock tests in Hindi with explanations; Test 1 is free after registration.",
      },
      {
        q: "MP Police Driver का syllabus क्या है? (Syllabus)",
        a: "परीक्षा में 3 खंड हैं और इन टेस्ट में मोटर वाहन अधिनियम, सड़क संकेत, सुरक्षित ड्राइविंग और वाहन यांत्रिकी भी शामिल हैं। पूरा पाठ्यक्रम esb.mp.gov.in की नियम पुस्तिका में देखें। The paper has 3 sections; these tests also cover the Motor Vehicles Act, road signs, safe driving and vehicle mechanics. See the MPESB rule book for the full syllabus.",
      },
    ],
  },
  nt: {
    series: "nt",
    path: "/mp-naib-tehsildar-mock-tests/",
    theme: "blue",
    examHi: "MP नायब तहसीलदार विभागीय परीक्षा",
    examEn: "MP Naib Tehsildar Departmental Exam",
    examAt: "2027-01-10T00:00:00+05:30",
    dateHi: "10 जनवरी",
    dateLongHi: "10 जनवरी 2027",
    dateLongEn: "10 January 2027",
    sourceHi: "MPESB सूचना दिनांक 11.11.2026 और नायब तहसीलदार नियम पुस्तिका 2026 (esb.mp.gov.in)",
    sourceUrl: "https://esb.mp.gov.in/",
    label: "नायब तहसीलदार",
  },
  mppsc: { ...MPPSC, series: "mppsc", path: "/mppsc-prelims-mock-tests/" },
  mppsc2: { ...MPPSC, series: "mppsc2", path: "/mppsc-csat-mock-tests/" },
  uptet: {
    series: "uptet",
    path: "/uptet-mock-tests/",
    theme: "blue",
    examHi: "UPTET 2026 (शिक्षक पात्रता परीक्षा)",
    examEn: "UPTET 2026 (Teacher Eligibility Test)",
    examAt: "2027-02-26T00:00:00+05:30",
    dateHi: "26–27 फ़रवरी (संभावित)",
    dateLongHi: "26 और 27 फ़रवरी 2027",
    dateLongEn: "26 and 27 February 2027",
    tentative: true,
    sourceHi: "UPESSC विज्ञापन 10/2026 पर आधारित समाचार रिपोर्ट; पुष्टि upessc.up.gov.in पर करें",
    sourceUrl: "https://upessc.up.gov.in/",
    label: "UPTET",
    extraFaqs: [
      {
        q: "UPTET का syllabus और विषय क्या हैं? (Syllabus)",
        a: "इन मॉक टेस्ट में: पेपर 1 (कक्षा 1 से 5) बाल विकास, हिंदी, अंग्रेज़ी, गणित और पर्यावरण अध्ययन; पेपर 2 (कक्षा 6 से 8) गणित-विज्ञान या सामाजिक अध्ययन। पूरा आधिकारिक पाठ्यक्रम upessc.up.gov.in पर देखें। Paper 1 covers child development, Hindi, English, maths and EVS; Paper 2 covers maths-science or social studies. See upessc.up.gov.in for the official syllabus.",
      },
    ],
  },
};
