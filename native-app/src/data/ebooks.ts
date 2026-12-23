import type { Bi } from "@/lib/i18n";

// Same e-books as the website section "E-books / PDF Notes" (/ebook-pdf-notes.html).
// App rule: no price, buy or payment words here. Read-only in the app, no download (owner, 23 Dec 2026).
// Ids and page counts match BOOKS in the Edge Function app-open.
export type Ebook = { id: string; emoji: string; title: Bi; sub: Bi; pages: number };

export const EBOOKS: Ebook[] = [
  { id: "mpgk", emoji: "🧠", pages: 209,
    title: { hi: "मध्यप्रदेश सामान्य ज्ञान 5000 वन-लाइनर", en: "MP GK 5000 One-Liners" },
    sub: { hi: "हर तथ्य के साथ ट्रिक · 25 अध्याय", en: "A trick with every fact · 25 chapters" } },
  { id: "msup", emoji: "📗", pages: 236,
    title: { hi: "मध्यप्रदेश महिला पर्यवेक्षक 5000 वन-लाइनर", en: "MP Mahila Supervisor 5000 One-Liners" },
    sub: { hi: "हर तथ्य के साथ ट्रिक · 25 अध्याय", en: "A trick with every fact · 25 chapters" } },
  { id: "gs5020", emoji: "📘", pages: 232,
    title: { hi: "Static GK वन-लाइनर: इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था", en: "Static GK One-Liners: History, Geography, Polity, Economy" },
    sub: { hi: "हर तथ्य के साथ ट्रिक · 25 अध्याय", en: "A trick with every fact · 25 chapters" } },
  { id: "sci5000", emoji: "🔬", pages: 218,
    title: { hi: "सामान्य विज्ञान 5000 वन-लाइनर", en: "General Science 5000 One-Liners" },
    sub: { hi: "जीव विज्ञान, रसायन, भौतिकी, पर्यावरण", en: "Biology, Chemistry, Physics, Environment" } },
  { id: "mpsam25", emoji: "📰", pages: 62,
    title: { hi: "मध्यप्रदेश समसामयिकी 2025", en: "MP Current Affairs Magazine 2025" },
    sub: { hi: "जनवरी – दिसंबर 2025 · 93 खबरें", en: "Jan – Dec 2025 · 93 news" } },
  { id: "mpsam26", emoji: "📰", pages: 64,
    title: { hi: "मध्यप्रदेश समसामयिकी 2026 (जनवरी – नवंबर)", en: "MP Current Affairs Magazine 2026 (Jan – Nov)" },
    sub: { hi: "जनवरी – नवंबर 2026 · 103 खबरें", en: "Jan – Nov 2026 · 103 news" } },
];

export const ebookById = (id: string) => EBOOKS.find((b) => b.id === id);
