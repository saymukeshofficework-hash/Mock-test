import type { Bi } from "@/lib/i18n";
import { SITE_URL } from "@/lib/config";

// Same e-books as the website section "E-books / PDF Notes" (/ebook-pdf-notes.html).
// App rule: no price, buy or payment words here. Locked books open WhatsApp for unlock.
export type Ebook = { id: string; product: string; folder: string; emoji: string; title: Bi; sub: Bi; pages: number };

export const EBOOKS: Ebook[] = [
  { id: "mpgk", product: "mpgk-pdf", folder: "mp-gk-ebook", emoji: "🧠", pages: 209,
    title: { hi: "मध्यप्रदेश सामान्य ज्ञान 5000 वन-लाइनर", en: "MP GK 5000 One-Liners" },
    sub: { hi: "हर तथ्य के साथ ट्रिक · 25 अध्याय", en: "A trick with every fact · 25 chapters" } },
  { id: "msup", product: "msup-pdf", folder: "mahila-supervisor-ebook", emoji: "📗", pages: 236,
    title: { hi: "मध्यप्रदेश महिला पर्यवेक्षक 5000 वन-लाइनर", en: "MP Mahila Supervisor 5000 One-Liners" },
    sub: { hi: "हर तथ्य के साथ ट्रिक · 25 अध्याय", en: "A trick with every fact · 25 chapters" } },
  { id: "gs5020", product: "gs5020-pdf", folder: "gs-5020-ebook", emoji: "📘", pages: 232,
    title: { hi: "Static GK वन-लाइनर: इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था", en: "Static GK One-Liners: History, Geography, Polity, Economy" },
    sub: { hi: "हर तथ्य के साथ ट्रिक · 25 अध्याय", en: "A trick with every fact · 25 chapters" } },
  { id: "sci5000", product: "sci5000-pdf", folder: "science-5000-ebook", emoji: "🔬", pages: 218,
    title: { hi: "सामान्य विज्ञान 5000 वन-लाइनर", en: "General Science 5000 One-Liners" },
    sub: { hi: "जीव विज्ञान, रसायन, भौतिकी, पर्यावरण", en: "Biology, Chemistry, Physics, Environment" } },
  { id: "mpsam25", product: "mpsam-pdf", folder: "mp-samsamayiki-ebook", emoji: "📰", pages: 62,
    title: { hi: "मध्यप्रदेश समसामयिकी 2025", en: "MP Current Affairs Magazine 2025" },
    sub: { hi: "जनवरी – दिसंबर 2025 · 93 खबरें · 2025 + 2026 दोनों अंक साथ", en: "Jan – Dec 2025 · 93 news · comes with the 2026 issue" } },
  { id: "mpsam26", product: "mpsam-pdf", folder: "mp-samsamayiki-ebook", emoji: "📰", pages: 64,
    title: { hi: "मध्यप्रदेश समसामयिकी 2026 (जनवरी – नवंबर)", en: "MP Current Affairs Magazine 2026 (Jan – Nov)" },
    sub: { hi: "जनवरी – नवंबर 2026 · 103 खबरें · 2025 + 2026 दोनों अंक साथ", en: "Jan – Nov 2026 · 103 news · comes with the 2025 issue" } },
];

export const ebookById = (id: string) => EBOOKS.find((b) => b.id === id);
export const ebookSamples = (b: Ebook) => Array.from({ length: 6 }, (_, i) => `${SITE_URL}/${b.folder}/demo/demo-${i + 1}.jpg`);
