// TETTESTHUB — paid PDF notes: Razorpay order, payment verification, time-limited download.
// Secrets (Supabase dashboard → Edge Functions → Secrets):
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET            (required to sell)
//   RAZORPAY_WEBHOOK_SECRET                          (optional, for the razorpay-webhook function)
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are provided by the platform.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// kind "pdf": one private file in bucket "notes"; kind "tests": unlocks private test files in bucket "tests";
// kind "combo": the PDF in `file` + the test series (bucket "tests", folder TESTS_FOLDER)
const TESTS_FOLDER = "ag3";
const PRODUCTS: Record<string, { amount: number; file: string; downloadName: string; title: string; kind?: "pdf" | "tests" | "combo" | "ca" | "tet"; also?: string[]; tests?: string; pdfs?: string[] }> = {
  "static-gk-hi-en": {
    amount: 9900, // ₹99 in paise
    file: "TETTestHub_Static_GK_Hindi_English.pdf",
    downloadName: "TETTestHub_Static_GK_Hindi_English.pdf",
    title: "Static GK — Hindi + English PDF Notes",
  },
  "ag3-en": {
    amount: 29900, // paise
    file: "TESTHUB_AG3_2026_ENGLISH_COMPLETE_NOTES.pdf",
    downloadName: "TETTESTHUB-MP-High-Court-AG3-2026-English-Notes.pdf",
    title: "MP High Court AG-3 2026 — English Notes (PDF)",
  },
  "ag3-hi": {
    amount: 29900,
    file: "TESTHUB_AG3_2026_HINDI_COMPLETE_NOTES.pdf",
    downloadName: "TETTESTHUB-MP-High-Court-AG3-2026-Hindi-Notes.pdf",
    title: "MP हाई कोर्ट सहायक ग्रेड-3 2026 — हिंदी नोट्स (PDF)",
  },
  "ag3-tests": {
    amount: 9900,
    kind: "tests",
    file: "ag3", // folder in bucket "tests": ag3/02.json … ag3/25.json
    downloadName: "",
    title: "MP High Court AG-3 2026 — 25 Full Mock Tests (Test Series)",
  },
  "ag3-combo-en": {
    amount: 34900,
    kind: "combo",
    file: "TESTHUB_AG3_2026_ENGLISH_COMPLETE_NOTES.pdf",
    downloadName: "TETTESTHUB-MP-High-Court-AG3-2026-English-Notes.pdf",
    title: "Combo: MP High Court AG-3 2026 English Notes (PDF) + 25 Mock Tests",
  },
  "ag3-combo-hi": {
    amount: 34900,
    kind: "combo",
    file: "TESTHUB_AG3_2026_HINDI_COMPLETE_NOTES.pdf",
    downloadName: "TETTESTHUB-MP-High-Court-AG3-2026-Hindi-Notes.pdf",
    title: "कॉम्बो: MP हाई कोर्ट सहायक ग्रेड-3 2026 हिंदी नोट्स (PDF) + 25 मॉक टेस्ट",
  },
  "pcgd-tests": {
    amount: 9900,
    kind: "tests",
    file: "pcgd", // bucket "tests": pcgd/03.json … (tests 1–2 are free, public)
    downloadName: "",
    title: "MP पुलिस आरक्षक (जी.डी.) 2026 — 25 फुल मॉक टेस्ट",
  },
  "asi-tests": {
    amount: 9900,
    kind: "tests",
    file: "asi", // bucket "tests": asi/03.json … (tests 1–2 are free, public)
    downloadName: "",
    title: "MP पुलिस सूबेदार (शीघ्रलेखक) / ASI 2026 — 25 फुल मॉक टेस्ट",
  },
  "pcdr-tests": {
    amount: 9900,
    kind: "tests",
    file: "pcdr", // private bucket "tests": pcdr/02.json … pcdr/25.json; test 1 is public
    downloadName: "",
    title: "MP पुलिस आरक्षक (चालक) 2026 — 25 फुल मॉक टेस्ट",
  },
  "jnv6-tests": {
    amount: 9900,
    kind: "tests",
    file: "jnv6", // private bucket "tests": jnv6/02.json … jnv6/15.json; test 1 is public
    downloadName: "",
    title: "नवोदय विद्यालय (JNVST) कक्षा 6 — 15 फुल मॉक टेस्ट",
  },
  "mpgrb-tests": {
    amount: 9900,
    kind: "tests",
    file: "mpgrb", // private bucket "tests": mpgrb/02.json … mpgrb/25.json; test 1 is public
    downloadName: "",
    title: "मध्य प्रदेश ग्रामीण बैंक — 25 मॉक टेस्ट (80 प्रश्न)",
  },
  "mpsi-tests": {
    amount: 9900,
    kind: "tests",
    file: "mpsi", // private bucket "tests": mpsi/02.json … mpsi/25.json; test 1 is public
    downloadName: "",
    title: "MP पुलिस SI / सूबेदार 2026 — 25 फुल मॉक टेस्ट",
  },
  "msup-tests": {
    amount: 9900,
    kind: "tests",
    file: "msup", // private bucket "tests": msup/02.json … msup/25.json; test 1 is public
    downloadName: "",
    title: "MP महिला पर्यवेक्षक — 25 फुल मॉक टेस्ट / MP Mahila Supervisor — 25 Mock Tests",
  },
  "psachiv-tests": {
    amount: 9900,
    kind: "tests",
    file: "psachiv", // private bucket "tests": psachiv/02.json … psachiv/25.json; test 1 is public
    downloadName: "",
    title: "MP पंचायत सचिव — 25 फुल मॉक टेस्ट / MP Panchayat Sachiv — 25 Mock Tests",
  },
  "nt-tests": {
    amount: 9900,
    kind: "tests",
    file: "nt", // private bucket "tests": nt/02.json … nt/25.json; test 1 is public
    downloadName: "",
    title: "MP नायब तहसीलदार — 25 फुल मॉक टेस्ट / MP Naib Tehsildar — 25 Mock Tests",
  },
  "rrbsm-tests": {
    amount: 9900,
    kind: "tests",
    file: "rrbsm", // private bucket "tests": rrbsm/02.json … rrbsm/25.json; test 1 is public
    downloadName: "",
    title: "RRB स्टेशन मास्टर — 25 मॉक टेस्ट / RRB Station Master — 25 Mock Tests",
  },
  "rrbalp-tests": {
    amount: 9900,
    kind: "tests",
    file: "rrbalp", // private bucket "tests": rrbalp/02.json … rrbalp/25.json; test 1 is public
    downloadName: "",
    title: "RRB ALP CBT-1 — 25 मॉक टेस्ट / RRB ALP CBT-1 — 25 Mock Tests",
  },
  "rrbgd-tests": {
    amount: 9900,
    kind: "tests",
    file: "rrbgd", // private bucket "tests": rrbgd/02.json … rrbgd/25.json; test 1 is public
    downloadName: "",
    title: "RRB ग्रुप D — 25 मॉक टेस्ट / RRB Group D — 25 Mock Tests",
  },
  "rrbrpf-tests": {
    amount: 9900,
    kind: "tests",
    file: "rrbrpf", // private bucket "tests": rrbrpf/02.json … rrbrpf/25.json; test 1 is public
    downloadName: "",
    title: "RPF कांस्टेबल — 25 मॉक टेस्ट / RPF Constable — 25 Mock Tests",
  },
  "ssccgl-tests": {
    amount: 9900,
    kind: "tests",
    file: "ssccgl", // private bucket "tests": ssccgl/02.json … ssccgl/25.json; test 1 is public
    downloadName: "",
    title: "SSC CGL टियर-1 — 25 मॉक टेस्ट / SSC CGL Tier-I — 25 Mock Tests",
  },
  "rrbpara-tests": {
    amount: 9900,
    kind: "tests",
    file: "rrbpara", // private bucket "tests": rrbpara/02.json … rrbpara/25.json; test 1 is public
    downloadName: "",
    title: "RRB पैरामेडिकल (नर्सिंग सुपरिंटेंडेंट) — 25 मॉक टेस्ट / RRB Paramedical (Nursing Superintendent) — 25 Mock Tests",
  },
  "sscchsl-tests": {
    amount: 9900,
    kind: "tests",
    file: "sscchsl", // private bucket "tests": sscchsl/02.json … sscchsl/25.json; test 1 is public
    downloadName: "",
    title: "SSC CHSL टियर-1 — 25 मॉक टेस्ट / SSC CHSL Tier-I — 25 Mock Tests",
  },
  "forest-tests": {
    amount: 9900,
    kind: "tests",
    file: "forest", // private bucket "tests": forest/02.json … forest/25.json; test 1 is public
    downloadName: "",
    title: "MP वनरक्षक / जेल प्रहरी — 25 मॉक टेस्ट / MP Forest Guard / Jail Prahari — 25 Mock Tests",
  },
  "tetv3-tests": {
    amount: 9900,
    kind: "tests",
    file: "tetv3", // private bucket "tests": tetv3/02.json … tetv3/25.json; test 1 is public
    downloadName: "",
    title: "MP TET वर्ग-3 — 25 मॉक टेस्ट / MP TET Varg-3 — 25 Mock Tests",
  },
  "tetv2-tests": {
    amount: 9900,
    kind: "tests",
    file: "tetv2", // private bucket "tests": tetv2/02.json … tetv2/25.json; test 1 is public
    downloadName: "",
    title: "MP TET वर्ग-2 — 25 मॉक टेस्ट / MP TET Varg-2 — 25 Mock Tests",
  },
  "abkari-tests": {
    amount: 9900,
    kind: "tests",
    file: "abkari", // private bucket "tests": abkari/02.json … abkari/25.json; test 1 is public
    downloadName: "",
    title: "MP आबकारी आरक्षक — 25 मॉक टेस्ट / MP Abkari Arakshak — 25 Mock Tests",
  },
  "pnst-tests": {
    amount: 9900,
    kind: "tests",
    file: "pnst", // private bucket "tests": pnst/02.json … pnst/25.json; test 1 is public
    downloadName: "",
    title: "MP PNST — 25 मॉक टेस्ट / MP PNST — 25 Mock Tests",
  },
  "g2aeo-tests": {
    amount: 9900,
    kind: "tests",
    file: "g2aeo", // private bucket "tests": g2aeo/02.json … g2aeo/25.json; test 1 is public
    downloadName: "",
    title: "MP कृषि विस्तार अधिकारी — 25 मॉक टेस्ट / MP Agriculture Extension Officer — 25 Mock Tests",
  },
  "g3civil-tests": {
    amount: 9900,
    kind: "tests",
    file: "g3civil", // private bucket "tests": g3civil/02.json … g3civil/25.json; test 1 is public
    downloadName: "",
    title: "MP उप यंत्री (सिविल) — 25 मॉक टेस्ट / MP Sub Engineer (Civil) — 25 Mock Tests",
  },
  "g5nurse-tests": {
    amount: 9900,
    kind: "tests",
    file: "g5nurse", // private bucket "tests": g5nurse/02.json … g5nurse/25.json; test 1 is public
    downloadName: "",
    title: "MP स्टाफ नर्स — 25 मॉक टेस्ट / MP Staff Nurse — 25 Mock Tests",
  },
  "sscmts-tests": {
    amount: 9900,
    kind: "tests",
    file: "sscmts", // private bucket "tests": sscmts/02.json … sscmts/25.json; test 1 is public
    downloadName: "",
    title: "SSC MTS — 25 bilingual mock tests",
  },
  "sscgd-tests": {
    amount: 9900,
    kind: "tests",
    file: "sscgd", // private bucket "tests": sscgd/02.json … sscgd/25.json; test 1 is public
    downloadName: "",
    title: "SSC GD — 25 मॉक टेस्ट / SSC GD — 25 Mock Tests",
  },
  "uptet-tests": {
    amount: 9900,
    kind: "tests",
    file: "uptet", // private bucket "tests": uptet/02.json … 25.json; test 1 is public
    downloadName: "",
    title: "UPTET 2026 — 25 मॉक टेस्ट / UPTET 2026 — 25 Mock Tests",
  },
  "ctet-tests": {
    amount: 9900,
    kind: "tests",
    // combo: one ₹99 order opens CTET Paper 1 (ctet1) and Paper 2 Maths-Science (ctet2ms) + Social Studies (ctet2sst)
    file: "ctet1", // private bucket "tests": ctet1|ctet2ms|ctet2sst/02.json … 25.json; test 1 of each is public
    also: ["ctet2ms", "ctet2sst"],
    downloadName: "",
    title: "CTET पेपर 1 + पेपर 2 — 75 मॉक टेस्ट / CTET Paper 1 + Paper 2 — 75 Mock Tests",
  },
  "ugcnet-tests": {
    // combo (owner, 2026-11-25): one order opens UGC NET Paper 1 (netp1) and English Paper 2 (neteng); ₹349 since 2026-12-21 (owner)
    amount: 34900,
    kind: "tests",
    file: "neteng", // private bucket "tests": neteng/02.json … 25.json and netp1/02.json … 25.json; test 1 of each is public
    also: ["netp1"],
    downloadName: "",
    title: "UGC NET पेपर 1 + अंग्रेज़ी पेपर 2 — 50 मॉक टेस्ट / UGC NET Paper 1 + English Paper 2 — 50 Mock Tests",
  },
  "group4-tests": {
    amount: 9900,
    kind: "tests",
    file: "group4", // private bucket "tests": group4/02.json … group4/25.json; test 1 is public
    downloadName: "",
    title: "MPESB ग्रुप-4 सहायक ग्रेड-3 — 25 मॉक टेस्ट / Group-4 Assistant Grade-3 — 25 Mock Tests",
  },
  "mppsc-tests": {
    amount: 9900,
    kind: "tests",
    file: "mppsc", // private bucket "tests": mppsc/02.json … mppsc/25.json; test 1 is public
    downloadName: "",
    title: "MPPSC राज्य सेवा प्रारंभिक — 25 मॉक टेस्ट / MPPSC Prelims — 25 Mock Tests",
  },
  "mppsc2-tests": {
    amount: 9900,
    kind: "tests",
    file: "mppsc2", // private bucket "tests": mppsc2/02.json … mppsc2/25.json; test 1 is public
    downloadName: "",
    title: "MPPSC प्रारंभिक प्रश्नपत्र-2 (CSAT) — 25 मॉक टेस्ट / MPPSC Prelims CSAT — 25 Mock Tests",
  },
  "rrbg-tests": {
    amount: 8500,
    // tests live in the main site's test_content (rrbntpc-g-full-NN); like TET, login required and
    // the main site's tet-unlock function adds Tests 02–25 to the buyer's profile via "tet_paid"
    kind: "tet",
    file: "",
    downloadName: "",
    title: "RRB NTPC Graduate Level — 25 Full CBT-1 Mock Tests",
  },
  "rrbu-tests": {
    amount: 8500,
    // RRB NTPC Undergraduate (10+2): same flow as rrbg-tests, series "rrbntpc-u" (rrbntpc-u-full-NN)
    kind: "tet",
    file: "",
    downloadName: "",
    title: "RRB NTPC Undergraduate 10+2 — 25 Full CBT-1 Mock Tests",
  },
  "tet-cpct": {
    amount: 9900,
    // MP CPCT exam + typing tests (main site test_content cpct-exam-NN / cpct-typing-NN), sold on
    // tettesthub.in/cpct/; tet-unlock adds tests 02–25 via "tet_paid" (series "cpct")
    kind: "tet",
    file: "",
    downloadName: "",
    title: "MP CPCT — 25 मॉक टेस्ट + 25 टाइपिंग टेस्ट / Mock + Typing Tests",
  },
  "ca-30": {
    amount: 4900,
    kind: "ca",
    file: "",
    downloadName: "",
    title: "करेंट अफेयर्स — 30 दिन का पास (MP, भारत, अंतरराष्ट्रीय)",
  },
  "ca-6m": {
    amount: 9900, // ₹99 in paise
    file: "TETTESTHUB_6_Month_Current_Affairs_Apr-Sep_2026.pdf",
    downloadName: "TETTESTHUB-6-Month-Current-Affairs-Apr-Sep-2026.pdf",
    title: "6 माह करेंट अफेयर्स नोट्स (अप्रैल–सितंबर 2026) — PDF",
  },
  "mpgk-pdf": {
    amount: 9900, // ₹99 in paise; guest PDF sale from /mp-gk-ebook/ (no login)
    file: "MP-GK-One-Liner-TETTESTHUB.pdf",
    downloadName: "TETTESTHUB-MP-GK-One-Liner.pdf",
    title: "मध्यप्रदेश सामान्य ज्ञान वन-लाइनर (ट्रिक सहित) — PDF",
  },
  "pcgd-mpgk-pack": {
    // GD Pack (owner, 5 Dec 2026): one order opens the MP Police GD tests (bucket "tests", folder pcgd)
    // + the MP GK 5000 one-liner PDF + the MP Samsamayiki 2025+2026 PDF (download with pdf: "<product>").
    // Login needed (tests are tied to the account). Download count is shared by both PDFs.
    amount: 17900,
    kind: "combo",
    file: "MP-GK-One-Liner-TETTESTHUB.pdf",
    tests: "pcgd",
    pdfs: ["mpgk-pdf", "mpsam-pdf"],
    downloadName: "TETTESTHUB-MP-GK-One-Liner.pdf",
    title: "MP Police GD Pack: 50 मॉक टेस्ट + MP GK 5000 वन-लाइनर PDF + MP समसामयिकी 2025-26 PDF",
  },
  "gs5020-pdf": {
    amount: 9900, // ₹99 in paise; guest PDF sale from /gs-5020-ebook/ (no login)
    file: "GS-5020-One-Liner-TETTESTHUB.pdf",
    downloadName: "TETTESTHUB-GS-5020-One-Liner.pdf",
    title: "GS 5020 वन-लाइनर: इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था (ट्रिक सहित) — PDF",
  },
  "sci5000-pdf": {
    amount: 9900, // ₹99 in paise; guest PDF sale from /science-5000-ebook/ (no login)
    file: "Science-5000-One-Liner-TETTESTHUB.pdf",
    downloadName: "TETTESTHUB-Science-5000-One-Liner.pdf",
    title: "सामान्य विज्ञान 5000 वन-लाइनर: जीव विज्ञान, रसायन, भौतिकी, पर्यावरण (ट्रिक सहित) — PDF",
  },
  "msup-pdf": {
    amount: 9900, // ₹99 in paise; guest PDF sale from /mahila-supervisor-ebook/ (no login)
    file: "MP-Mahila-Supervisor-5000-One-Liner-TETTESTHUB.pdf",
    downloadName: "TETTESTHUB-MP-Mahila-Supervisor-One-Liner.pdf",
    title: "मध्यप्रदेश महिला पर्यवेक्षक वन-लाइनर (ट्रिक सहित) — PDF",
  },
  "mpsam-pdf": {
    amount: 9900, // ₹99 in paise; both MP Samsamayiki issues (2025 + Jan–Nov 2026) as one PDF, guest sale from /mp-samsamayiki-ebook/ (no login)
    file: "MP-Samsamayiki-2025-2026-TETTESTHUB.pdf",
    downloadName: "TETTESTHUB-MP-Samsamayiki-2025-2026.pdf",
    title: "मध्यप्रदेश समसामयिकी 2025 + 2026 (दोनों अंक) — PDF",
  },
};
// TET subject series sold on tettesthub.in/tet/ (₹99 each, login required). The main site's
// tet-unlock function reads paid orders via "tet_paid" and adds the tests to the student's profile.
const TET_SERIES = ["tetp-hindi", "tetp-english", "tetp-sanskrit", "tets-hindi", "tets-english", "tets-sanskrit", "tets-maths", "tets-science", "tets-sst"];
for (const s of TET_SERIES) {
  PRODUCTS[`tet-${s}`] = { amount: 9900, file: "", downloadName: "", title: `TET टेस्ट सीरीज़ / Test Series (${s})`, kind: "tet" };
}
const PASS_DAYS = 30; // current affairs pass length
// 14-day free offer (owner, 2026-10-21): until this time any logged-in main-site student opens every
// paid mock test ("test" action with access_token). Same date in js/site-config.js.
const FREE_ACCESS_UNTIL = Date.parse("2026-11-04T23:59:59+05:30");
// per-series free week (owner, 2026-11-05)
const SERIES_FREE_UNTIL: Record<string, number> = {}; // every series locked at ₹99, Test 1 free (owner, 2026-11-24)
const MAX_DOWNLOADS = 10;
// a pack with several PDFs: `pdf` names one of its pdfs products, otherwise its own `file`
const pdfOf = (p: { file: string; downloadName: string; title: string; pdfs?: string[] }, pdf: unknown) =>
  typeof pdf === "string" && p.pdfs?.includes(pdf) && PRODUCTS[pdf] ? PRODUCTS[pdf] : p;
// Read-only e-books (owner, 2026-11-16): page images in the private "books" bucket
// (books/<id>/p-01.jpg …). Any logged-in main-site student can read; no PDF is ever served.
// "open": only pages 1..open can be read online; the rest is sold as the PDF (e.g. mp-gk → product mpgk-pdf).
const BOOKS: Record<string, { pages: number; hi: string; en: string; open?: number; buy?: string; pdf?: string }> = {
  "hc-ag3": { pages: 75, hi: "न्यायालय भर्ती विशेषांक — MP हाई कोर्ट सहायक ग्रेड-3 (2026)", en: "Court Recruitment Special — MP High Court Assistant Grade-3 (2026)" },
  "mp-ca-hi": { pages: 75, hi: "सामान्य ज्ञान नवीन संस्करण — मध्यप्रदेश समसामयिकी (मई–नवंबर 2026)", en: "MP Current Affairs May–Nov 2026 (Hindi)" },
  // "mp-gk" removed (owner, 2026-12-03): the whole paid PDF was readable by any logged-in student
  "mp-ca-en": { pages: 75, hi: "मध्यप्रदेश समसामयिकी (English) — मई–नवंबर 2026", en: "General Knowledge New Edition — MP Current Affairs May–Nov 2026 (English)" },
};
const LINK_SECONDS = 600;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

async function hmacHex(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
// Main-site login (tettesthub.in, Supabase project "ovaubhek…"). URL and anon key are public
// (same values as js/site-config.js); the student's access token is checked on that project.
// Rate limiter (rate_hit SQL function). Fails open: if the check itself errors, the
// request goes through, so a DB hiccup never blocks a real buyer.
const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
async function overLimit(key: string, windowSeconds: number, max: number): Promise<boolean> {
  try {
    const { data, error } = await db.rpc("rate_hit", { p_key: key, p_window_seconds: windowSeconds, p_max: max });
    return !error && data === false;
  } catch {
    return false;
  }
}
const busy = () => json({ error: "rate_limited", message: "बहुत ज़्यादा कोशिशें। कुछ मिनट बाद फिर कोशिश करें। / Too many attempts. Please try again in a few minutes." }, 429);

const MAIN_URL = "https://ovaubhekxjtkodkhsybg.supabase.co";
const MAIN_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92YXViaGVreGp0a29ka2hzeWJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NTk4NDMsImV4cCI6MjEwMzQzNTg0M30.KKDmp6mt2YEIKxI0BP5I7BvAgMAStNXJiwgUy3X4b2s";
async function loggedInUser(accessToken: string | undefined): Promise<string | null> {
  if (!accessToken || accessToken.length < 20) return null;
  try {
    const r = await fetch(`${MAIN_URL}/auth/v1/user`, { headers: { apikey: MAIN_ANON, Authorization: `Bearer ${accessToken}` } });
    if (!r.ok) return null;
    const u = await r.json();
    return typeof u?.id === "string" ? u.id : null;
  } catch {
    return null;
  }
}
// Admin preview pass (owner, 1 Dec 2026): a main-site admin (is_bridge_admin) gets every product
// open to check quality, without a fake ₹0 order. The pass is signed here with the service key,
// tied to one product, and expires after 30 days (the page then claims a new one).
async function isMainAdmin(accessToken: string | undefined): Promise<boolean> {
  if (!accessToken || accessToken.length < 20) return false;
  try {
    const r = await fetch(`${MAIN_URL}/rest/v1/rpc/is_bridge_admin`, {
      method: "POST",
      headers: { apikey: MAIN_ANON, Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: "{}",
    });
    return r.ok && (await r.json()) === true;
  } catch {
    return false;
  }
}
const ADMIN_SECRET = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ADMIN_PASS_DAYS = 30;
async function adminPass(product: string) {
  const exp = Math.floor(Date.now() / 1000) + ADMIN_PASS_DAYS * 86400;
  const body = `adm1.${product}.${exp}`;
  return `${body}.${await hmacHex(ADMIN_SECRET, "admin-pass|" + body)}`;
}
// returns the product of a valid, unexpired admin pass, else null
async function adminPassProduct(token: string): Promise<string | null> {
  const m = /^adm1\.([a-z0-9-]{2,40})\.(\d{10})\.([0-9a-f]{64})$/.exec(token);
  if (!m || !ADMIN_SECRET || !PRODUCTS[m[1]] || Number(m[2]) * 1000 < Date.now()) return null;
  const expected = await hmacHex(ADMIN_SECRET, `admin-pass|adm1.${m[1]}.${m[2]}`);
  return safeEqual(expected, m[3]) ? m[1] : null;
}
function newToken() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function makeMpgrbTest(requestedTestNo: number) {
  // Each question template uses a test-wide index so its parameter combination
  // is unique across all 25 papers (250 questions per template family).
  const testNo = Math.max(1, Math.min(25, Number(requestedTestNo) || 1));
  const make = (s, hi, en, answer, wrong, shi, sen) => {
    const opts = [String(answer), ...wrong.map(String)];
    // Deterministic option order; questions remain distinct without relying on randomness.
    const shift = (testNo + hi.length + en.length) % opts.length;
    const ordered = opts.slice(shift).concat(opts.slice(0, shift));
    return {s,d:"m",a:ordered.indexOf(String(answer)),q:{hi,en},o:{hi:ordered,en:ordered},sol:{hi:shi,en:sen}};
  };
  const questions = [];
  const words = ["BANK","LOAN","CASH","RURAL","MONEY","CROP","FARM","SAVE","CREDIT","VILLAGE"];
  for (let i=0;i<40;i++) {
    const k=(testNo-1)*10+Math.floor(i/4), type=i%4;
    if(type===0) {
      const n=5+Math.floor(k/10), step=2+(k%10), seq=[n,n+step,n+2*step,n+3*step], ans=n+4*step;
      questions.push(make("reason",`श्रृंखला पूरी करें: ${seq.join(", ")}, ?`,`Complete the series: ${seq.join(", ")}, ?`,ans,[ans+step,ans-step,ans+2*step],`हर बार ${step} जोड़ने पर अगली संख्या ${ans} है।`,`Add ${step} each time; the next number is ${ans}.`));
    } else if(type===1) {
      const w=words[k%words.length], sh=1+Math.floor(k/words.length);
      const ans=w.split("").map(ch=>String.fromCharCode((ch.charCodeAt(0)-65+sh)%26+65)).join("");
      questions.push(make("reason",`हर अक्षर को ${sh} स्थान आगे बढ़ाएँ: ${w} का कोड क्या होगा?`,`Shift every letter forward by ${sh}: what is the code for ${w}?`,ans,[w,ans.split("").reverse().join(""),w.split("").reverse().join("")],`प्रत्येक अक्षर ${sh} स्थान आगे बढ़ाने पर ${ans} मिलता है।`,`Shifting each letter forward by ${sh} gives ${ans}.`));
    } else if(type===2) {
      const n=5+k, multiplier=3, ans=n*multiplier;
      questions.push(make("reason",`यदि 1→3, 2→6, 3→9, तो ${n}→?`,`If 1→3, 2→6, 3→9, then ${n}→?`,ans,[ans+3,ans-2,n+3],`संख्या को 3 से गुणा करें: ${n} × 3 = ${ans}।`,`Multiply by 3: ${n} × 3 = ${ans}.`));
    } else {
      const x=10+Math.floor(k/40), y=10+(k%40), ans=x+y;
      questions.push(make("reason",`${x} और ${y} का योग कितना है?`,`What is the sum of ${x} and ${y}?`,ans,[ans+5,ans-3,ans+10],`${x} + ${y} = ${ans}।`,`${x} + ${y} = ${ans}.`));
    }
  }
  for (let i=0;i<40;i++) {
    const k=(testNo-1)*8+Math.floor(i/5), type=i%5;
    if(type===0) {
      const v=20+k, rate=[10,15,20,25,30,40,50][k%7], ans=v*rate/100;
      questions.push(make("quant",`${v} का ${rate}% कितना है?`,`What is ${rate}% of ${v}?`,ans,[ans+5,ans+10,Math.max(1,ans-5)],`${v} × ${rate}/100 = ${ans}।`,`${v} × ${rate}/100 = ${ans}.`));
    } else if(type===1) {
      const principal=500*(1+k), rate=[5,6,8,10,12][k%5], years=1+(k%3), ans=principal*rate*years/100;
      questions.push(make("quant",`₹${principal} पर ${rate}% से ${years} वर्ष का साधारण ब्याज?`,`Simple interest on ₹${principal} at ${rate}% for ${years} year(s)?`,ans,[ans+50,Math.max(0,ans-50),ans+100],`SI = P × R × T / 100 = ₹${ans}।`,`SI = P × R × T / 100 = ₹${ans}.`));
    } else if(type===2) {
      const a=2+Math.floor(k/15), b=2+(k%15), ans=a*b;
      questions.push(make("quant",`${a} × ${b} का मान ज्ञात करें।`,`Calculate ${a} × ${b}.`,ans,[ans+1,ans+2,ans+3],`${a} × ${b} = ${ans}।`,`${a} × ${b} = ${ans}.`));
    } else if(type===3) {
      const a=10+Math.floor(k/50), b=10+(Math.floor(k/10)%5), c=10+(k%10), ans=Number(((a+b+c)/3).toFixed(2));
      questions.push(make("quant",`${a}, ${b}, ${c} का औसत कितना है?`,`What is the average of ${a}, ${b}, ${c}?`,ans,[Number((ans+2).toFixed(2)),Number((ans+4).toFixed(2)),Number(Math.max(0,ans-2).toFixed(2))],`औसत = (${a}+${b}+${c}) ÷ 3 = ${ans}।`,`Average = (${a}+${b}+${c}) ÷ 3 = ${ans}.`));
    } else {
      const price=100*(1+k), disc=[5,10,15,20,25][k%5], ans=price*(100-disc)/100;
      questions.push(make("quant",`₹${price} की वस्तु पर ${disc}% छूट के बाद कीमत?`,`Price after a ${disc}% discount on ₹${price}?`,ans,[ans+10,ans-10,price],`कीमत = ₹${price} × (100−${disc})/100 = ₹${ans}।`,`Price = ₹${price} × (100−${disc})/100 = ₹${ans}.`));
    }
  }
  return {test:testNo,title:{hi:"मध्य प्रदेश ग्रामीण बैंक — मॉक टेस्ट " + testNo,en:"Madhya Pradesh Gramin Bank — Mock Test " + testNo},sections:[{key:"reason",label:{hi:"रीजनिंग / तार्किक क्षमता",en:"Reasoning Ability"}},{key:"quant",label:{hi:"संख्यात्मक योग्यता",en:"Numerical Ability"}}],questions};
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  // deno-lint-ignore no-explicit-any
  let body: Record<string, any>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad_json" }, 400);
  }
  // tolerate pasted whitespace / quotes / "NAME=value" in the dashboard
  const clean = (v: string | undefined, name: string) => (v ?? "").trim().replace(new RegExp("^" + name + "\\s*=\\s*"), "").replace(/^["']|["']$/g, "").trim();
  const keyId = clean(Deno.env.get("RAZORPAY_KEY_ID"), "RAZORPAY_KEY_ID");
  const keySecret = clean(Deno.env.get("RAZORPAY_KEY_SECRET"), "RAZORPAY_KEY_SECRET");
  // Test keys must never sell to real buyers (a simulated payment would unlock paid content).
  // Set ALLOW_TEST_PAYMENTS=1 in Edge Function secrets only while testing.
  const testBlocked = keyId.startsWith("rzp_test_") && Deno.env.get("ALLOW_TEST_PAYMENTS") !== "1";
  const ready = !!keyId && !!keySecret && !testBlocked;

  switch (body.action) {
    case "diag": {
      // non-secret health check for setup
      return json({ idFormatOk: /^rzp_(test|live)_[A-Za-z0-9]+$/.test(keyId), mode: keyId.startsWith("rzp_live_") ? "live" : keyId.startsWith("rzp_test_") ? "test" : "unknown", idLen: keyId.length, secretLen: keySecret.length, selling: ready });
    }
    case "status": {
      const p = PRODUCTS[body.product ?? ""];
      if (!p) return json({ ready: false });
      if (p.kind === "ca") return json({ ready, amount: p.amount, days: PASS_DAYS });
      if (p.kind === "tet") return json({ ready, amount: p.amount });
      if (p.kind === "tests") {
        const dir = p.also?.includes(String(body.series ?? "")) ? String(body.series) : p.file;
        // MP Gramin Bank papers 2–25 are generated server-side after token verification,
        // so they do not need individual objects in the private storage bucket.
        if (body.product === "mpgrb-tests") {
          return json({ ready, amount: p.amount, tests: Array.from({ length: 24 }, (_, i) => i + 2) });
        }
        const { data } = await db.storage.from("tests").list(dir, { limit: 100 });
        const files = (data ?? []).filter((f) => f.name.endsWith(".json")).map((f) => parseInt(f.name, 10)).filter((n) => n > 0).sort((a, b) => a - b);
        return json({ ready: ready && files.length > 0, amount: p.amount, tests: files });
      }
      const slash = p.file.lastIndexOf("/");
      const { data } = await db.storage.from("notes").list(slash > 0 ? p.file.slice(0, slash) : "", { search: p.file.slice(slash + 1) });
      return json({ ready: ready && !!data?.length, amount: p.amount });
    }

    case "create": {
      const p = PRODUCTS[body.product ?? ""];
      if (!p) return json({ error: "unknown_product" }, 400);
      if (!ready) return json({ error: "payments_not_configured" }, 503);
      // link the order to the logged-in student so it unlocks on any device, even if the payment page reloads
      const buyer = await loggedInUser(body.access_token);
      if (p.kind === "tet" && !buyer) return json({ error: "login_required" }, 401);
      // max 30 new orders per IP and 15 per student in 10 minutes (real buyers need 1–3)
      const ip = clientIp(req);
      if (ip && (await overLimit(`create:ip:${ip}`, 600, 30))) return busy();
      if (buyer && (await overLimit(`create:user:${buyer}`, 600, 15))) return busy();
      const r = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Basic " + btoa(`${keyId}:${keySecret}`) },
        body: JSON.stringify({ amount: p.amount, currency: "INR", receipt: `${body.product}-${Date.now()}`, notes: { product: body.product } }),
      });
      const o = await r.json();
      if (!r.ok) return json({ error: "razorpay_order_failed", detail: o?.error?.description }, 502);
      const { error } = await db.from("orders").insert({ product: body.product, amount: p.amount, rzp_order_id: o.id, buyer_user_id: buyer });
      if (error) return json({ error: "db" }, 500);
      return json({ order_id: o.id, key_id: keyId, amount: p.amount, currency: "INR", name: "TETTESTHUB", description: p.title });
    }

    case "verify": {
      const { order_id, payment_id, signature } = body;
      if (!order_id || !payment_id || !signature || !ready) return json({ error: "bad_request" }, 400);
      const expected = await hmacHex(keySecret, `${order_id}|${payment_id}`);
      if (!safeEqual(expected, signature)) return json({ error: "signature_mismatch" }, 400);
      const { data: ord } = await db.from("orders").select("*").eq("rzp_order_id", order_id).maybeSingle();
      if (!ord) return json({ error: "unknown_order" }, 404);
      if (ord.download_token) return json({ token: ord.download_token });
      // fetch payment for buyer contact (best effort)
      let email: string | null = null, phone: string | null = null;
      try {
        const pr = await fetch(`https://api.razorpay.com/v1/payments/${payment_id}`, { headers: { Authorization: "Basic " + btoa(`${keyId}:${keySecret}`) } });
        if (pr.ok) { const pj = await pr.json(); email = pj.email ?? null; phone = pj.contact ?? null; }
      } catch { /* ignore */ }
      const token = newToken();
      await db.from("orders").update({ status: "paid", rzp_payment_id: payment_id, download_token: token, paid_at: new Date().toISOString(), email, phone })
        .eq("rzp_order_id", order_id);
      return json({ token });
    }

    case "claim": {
      // auto-unlock after payment: a paid order this browser started (order ids saved before checkout)
      // or one linked to the logged-in student. Covers UPI app switches that reload the page.
      const product = String(body.product ?? "");
      const p = PRODUCTS[product];
      if (!p) return json({ error: "unknown_product" }, 400);
      // a combo also unlocks the AG-3 test series
      // the GD Pack also unlocks the GD tests and the MP GK PDF
      const products = product === "ag3-tests" ? ["ag3-tests", "ag3-combo-en", "ag3-combo-hi"]
        : product === "pcgd-tests" || product === "mpgk-pdf" || product === "mpsam-pdf" ? [product, "pcgd-mpgk-pack"] : [product];
      const ids = (Array.isArray(body.order_ids) ? body.order_ids : []).filter((x: unknown) => typeof x === "string" && /^order_[A-Za-z0-9]{6,40}$/.test(x)).slice(0, 10);
      if (await isMainAdmin(body.access_token)) return json({ token: await adminPass(product), product, admin: true });
      const buyer = await loggedInUser(body.access_token);
      if (!ids.length && !buyer) return json({ error: "not_found" }, 404);
      let q = db.from("orders").select("download_token,product,paid_at").eq("status", "paid").in("product", products).not("download_token", "is", null);
      q = buyer && ids.length ? q.or(`buyer_user_id.eq.${buyer},rzp_order_id.in.(${ids.join(",")})`) : buyer ? q.eq("buyer_user_id", buyer) : q.in("rzp_order_id", ids);
      const { data: rows } = await q.order("paid_at", { ascending: false }).limit(5);
      // current affairs pass: only a pass that has not expired
      const ord = (rows ?? []).find((r) => p.kind !== "ca" || (r.paid_at && Date.now() - new Date(r.paid_at).getTime() < PASS_DAYS * 86400e3));
      if (!ord) return json({ error: "not_found" }, 404);
      return json({ token: ord.download_token, product: ord.product });
    }

    case "tet_paid": {
      // TET series the logged-in student has paid for (read by the main site's tet-unlock function)
      const buyer = await loggedInUser(body.access_token);
      if (!buyer) return json({ error: "login_required" }, 401);
      if (await isMainAdmin(body.access_token)) return json({ series: [...TET_SERIES, "rrbntpc-g", "rrbntpc-u", "cpct"] });
      const { data: rows } = await db.from("orders").select("product").eq("status", "paid").eq("buyer_user_id", buyer).or("product.like.tet-%,product.eq.rrbg-tests,product.eq.rrbu-tests");
      // RRB NTPC series are reported as "rrbntpc-g" (Graduate) and "rrbntpc-u" (10+2)
      const series = [...new Set((rows ?? []).map((r) => (r.product === "rrbg-tests" ? "rrbntpc-g" : r.product === "rrbu-tests" ? "rrbntpc-u" : String(r.product).slice(4))))].filter((s) => TET_SERIES.includes(s) || s === "rrbntpc-g" || s === "rrbntpc-u" || s === "cpct");
      return json({ series });
    }

    case "admin_paid_users": {
      // admin Users page (examhelp /admin): real paid orders (₹0 owner orders left out). Only a main-site
      // admin token passes: is_bridge_admin() is checked on the main project with that token.
      const t = String(body.access_token ?? "");
      if (t.length < 20) return json({ error: "login_required" }, 401);
      const isAdmin = await isMainAdmin(t);
      if (!isAdmin) return json({ error: "forbidden" }, 403);
      const { data: rows, error } = await db.from("orders").select("buyer_user_id,email,phone,product,amount,paid_at,rzp_payment_id")
        .eq("status", "paid").gt("amount", 0).order("paid_at", { ascending: false }).limit(5000);
      if (error) return json({ error: "db" }, 500);
      // the full payment id is never sent: only its last 6 characters, to tell orders apart
      return json({ orders: (rows ?? []).map(({ rzp_payment_id, ...r }) => ({ ...r, pay_last: String(rzp_payment_id ?? "").slice(-6), title: PRODUCTS[r.product]?.title ?? r.product })) });
    }

    case "recover": {
      // buyer lost the page: payment id + email or phone used at checkout
      const pid = (body.payment_id ?? "").trim();
      const who = (body.contact ?? "").trim().toLowerCase();
      if (!pid.startsWith("pay_") || who.length < 5) return json({ error: "bad_request" }, 400);
      // stop guessing payment id + email/phone: 10 tries per IP per hour
      const rip = clientIp(req);
      if (rip && (await overLimit(`recover:ip:${rip}`, 3600, 10))) return busy();
      const { data: ord } = await db.from("orders").select("*").eq("rzp_payment_id", pid).eq("status", "paid").maybeSingle();
      const digits = (s: string | null) => (s ?? "").replace(/\D/g, "").slice(-10);
      if (!ord || !(ord.email?.toLowerCase() === who || (digits(ord.phone) && digits(ord.phone) === digits(who)))) return json({ error: "not_found" }, 404);
      return json({ token: ord.download_token });
    }

    case "download": {
      const token = body.token ?? "";
      if (token.length < 20) return json({ error: "bad_token" }, 400);
      const ap = await adminPassProduct(token);
      if (ap) {
        // admin pass: no download counter, no order row
        const p = PRODUCTS[ap];
        if (body.peek) return json({ product: ap, kind: p.kind ?? "pdf", title: p.title, downloads: 0, max: MAX_DOWNLOADS, admin: true });
        if (p.kind === "tests" || p.kind === "ca" || p.kind === "tet") return json({ error: "not_a_pdf" }, 400);
        const f = pdfOf(p, body.pdf);
        const { data, error } = await db.storage.from("notes").createSignedUrl(f.file, LINK_SECONDS, { download: f.downloadName });
        if (error || !data) return json({ error: "storage" }, 500);
        return json({ url: data.signedUrl, title: f.title, downloads: 0, max: MAX_DOWNLOADS });
      }
      const { data: ord } = await db.from("orders").select("*").eq("download_token", token).eq("status", "paid").maybeSingle();
      if (!ord) return json({ error: "not_found" }, 404);
      const p = PRODUCTS[ord.product];
      if (body.peek) {
        const expires_at = p.kind === "ca" && ord.paid_at ? new Date(new Date(ord.paid_at).getTime() + PASS_DAYS * 86400e3).toISOString() : undefined;
        return json({ product: ord.product, kind: p.kind ?? "pdf", title: p.title, downloads: ord.downloads, max: MAX_DOWNLOADS, payment_id: ord.rzp_payment_id, expires_at });
      }
      if (p.kind === "tests" || p.kind === "ca" || p.kind === "tet") return json({ error: "not_a_pdf" }, 400);
      if (ord.downloads >= MAX_DOWNLOADS) return json({ error: "limit", max: MAX_DOWNLOADS }, 429);
      const f = pdfOf(p, body.pdf);
      const { data, error } = await db.storage.from("notes").createSignedUrl(f.file, LINK_SECONDS, { download: f.downloadName });
      if (error || !data) return json({ error: "storage" }, 500);
      await db.from("orders").update({ downloads: ord.downloads + 1 }).eq("id", ord.id);
      return json({ url: data.signedUrl, title: f.title, downloads: ord.downloads + 1, max: MAX_DOWNLOADS });
    }

    case "ca_index": {
      // public: which days are published (no content)
      const { data } = await db.from("ca_days").select("day,items").order("day", { ascending: false }).limit(90);
      return json({ days: data ?? [], amount: PRODUCTS["ca-30"].amount, pass_days: PASS_DAYS, ready });
    }

    case "ca_day": {
      // free: one day's current affairs for everyone (no pass needed)
      let q = db.from("ca_days").select("day,data").order("day", { ascending: false }).limit(1);
      if (body.day && /^\d{4}-\d{2}-\d{2}$/.test(body.day)) q = db.from("ca_days").select("day,data").eq("day", body.day).limit(1);
      const { data: rows } = await q;
      const row = rows?.[0];
      return json({ day: row?.day ?? null, data: row?.data ?? null });
    }

    case "book_list": {
      return json({ books: Object.entries(BOOKS).map(([id, b]) => ({ id, pages: b.pages, hi: b.hi, en: b.en, open: b.open, buy: b.buy, pdf: !!b.pdf })) });
    }

    case "book_pdf": {
      // logged-in students read the PDF inside the on-screen reader (rendered to canvas, no download button)
      const b = BOOKS[String(body.book ?? "")];
      if (!b?.pdf) return json({ error: "not_found" }, 404);
      const reader = await loggedInUser(body.access_token);
      if (!reader) return json({ error: "login_required" }, 401);
      // whole-PDF fetch: 30 per student per hour (stops bulk scraping, normal reading needs a few)
      if (await overLimit(`book_pdf:user:${reader}`, 3600, 30)) return busy();
      const { data, error } = await db.storage.from("notes").download(b.pdf);
      if (error || !data) return json({ error: "storage" }, 500);
      return new Response(data, { headers: { ...cors, "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store" } });
    }

    case "book_pages": {
      // logged-in students only; short-lived links to a few page images at a time
      const b = BOOKS[String(body.book ?? "")];
      if (!b) return json({ error: "not_found" }, 404);
      if (!(await loggedInUser(body.access_token))) return json({ error: "login_required" }, 401);
      const from = Math.max(1, Math.min(b.pages, parseInt(String(body.from ?? "1"), 10) || 1));
      const count = Math.max(1, Math.min(4, parseInt(String(body.count ?? "2"), 10) || 2));
      const last = Math.min(b.pages, b.open ?? b.pages);
      if (from > last) return json({ error: "locked", open: last });
      const paths = [];
      for (let n = from; n < from + count && n <= last; n++) paths.push(`${body.book}/p-${String(n).padStart(2, "0")}.jpg`);
      const { data, error } = await db.storage.from("books").createSignedUrls(paths, 180);
      if (error || !data) return json({ error: "storage" }, 500);
      return json({ pages: b.pages, from, urls: data.map((d) => d.signedUrl) });
    }

    case "test": {
      // paid mock test paper: token of a paid "tests" order + test number
      const token = body.token ?? "";
      const n = parseInt(String(body.n ?? ""), 10);
      if (!token && body.access_token && (Date.now() < FREE_ACCESS_UNTIL || Date.now() < (SERIES_FREE_UNTIL[String(body.series ?? "")] ?? 0)) && n >= 1 && n <= 50) {
        // free offer: logged-in student, any "tests" series folder
        if (!(await loggedInUser(body.access_token))) return json({ error: "login_required" }, 401);
        const folder = String(body.series ?? "");
        if (!Object.values(PRODUCTS).some((x) => x.kind === "tests" && (x.file === folder || !!x.also?.includes(folder)))) return json({ error: "not_found" }, 404);
        if (folder === "mpgrb") {
        const data = makeMpgrbTest(n);
        return json(data, 200);
      }
      const { data, error } = await db.storage.from("tests").download(`${folder}/${String(n).padStart(2, "0")}.json`);
        if (error || !data) return json({ error: "no_test" }, 404);
        return new Response(await data.text(), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "private, max-age=600" } });
      }
      if (token.length < 20 || !(n >= 1 && n <= 50)) return json({ error: "bad_request" }, 400);
      const ap = await adminPassProduct(token);
      const { data: ord } = ap ? { data: { product: ap } } : await db.from("orders").select("product,status").eq("download_token", token).eq("status", "paid").maybeSingle();
      const p = ord ? PRODUCTS[ord.product] : null;
      if (!p || (p.kind !== "tests" && p.kind !== "combo")) return json({ error: "not_found" }, 404);
      // each token only opens its own series folder (combo tokens → the AG-3 series)
      const folder = p.kind !== "tests" ? (p.tests ?? TESTS_FOLDER) : p.also?.includes(String(body.series ?? "")) ? String(body.series) : p.file;
      if (body.series && body.series !== folder) return json({ error: "wrong_series" }, 403);
      const { data, error } = await db.storage.from("tests").download(`${folder}/${String(n).padStart(2, "0")}.json`);
      if (error || !data) return json({ error: "no_test" }, 404);
      return new Response(await data.text(), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "private, max-age=600" } });
    }
  }
  return json({ error: "unknown_action" }, 400);
});
