import Link from "next/link";
import { JsonLd } from "@/components/ui/Primitives";

// Short answer-first page (syllabus, old papers) that leads into a test series.
export function InfoPage({
  h1,
  answer,
  table,
  sources,
  faqs,
  cta,
  links,
}: {
  h1: string;
  answer: string;
  table?: { head: string[]; rows: string[][]; note?: string };
  sources: { label: string; url: string }[];
  faqs: { q: string; a: string }[];
  cta: { href: string; label: string; text: string };
  links: { href: string; label: string }[];
}) {
  return (
    <article className="container-page space-y-6 py-6 pb-28 sm:py-10 sm:pb-12">
      <header className="space-y-3">
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{h1}</h1>
        <p className="text-ink-700">{answer}</p>
      </header>

      {table ? (
        <section className="card overflow-x-auto p-4 sm:p-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>{table.head.map((h) => <th key={h} className="border-b px-2 py-2 font-bold text-brand-900">{h}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map((r) => (
                <tr key={r[0]}>{r.map((c, i) => <td key={i} className="border-b px-2 py-2 text-ink-700">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
          {table.note ? <p className="mt-3 text-sm text-ink-500">{table.note}</p> : null}
        </section>
      ) : null}

      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-900">आधिकारिक स्रोत (Official source)</h2>
        <ul className="mt-3 space-y-2">
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-600 underline underline-offset-2">{s.label}</a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-500">TETTESTHUB किसी सरकारी संस्था से जुड़ी नहीं है। Not a government website.</p>
      </section>

      <section className="card border-2 border-brand-600 p-5 sm:p-6">
        <p className="text-ink-700">{cta.text}</p>
        <Link href={cta.href} className="btn-primary mt-3 w-full sm:w-auto">{cta.label}</Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-brand-900">अक्सर पूछे जाने वाले प्रश्न (FAQ)</h2>
        {faqs.map((f) => (
          <details key={f.q} className="group card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="text-ink-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="px-5 pb-5 text-ink-700">{f.a}</p>
          </details>
        ))}
      </section>

      <nav className="card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-900">ज़रूरी लिंक (Useful links)</h2>
        <ul className="mt-3 space-y-2">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="font-medium text-brand-600 underline underline-offset-2">{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </article>
  );
}
