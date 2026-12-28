import Link from "next/link";
import type { Content, Doc } from "../content/types";
import { href, type Locale, type Page } from "../lib/routes";
import { site } from "../lib/site";

/** Renders the small markup described in content/types.ts. */
function Rich({ text, locale }: { text: string; locale: Locale }) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\{email\})/).map((part, i) => {
    if (part === "{email}") {
      return <a key={i} dir="ltr" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;
    }
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const [, label, target] = link;
    return target.startsWith("/")
      ? <Link key={i} href={href(locale, target.slice(1) as Page)}>{label}</Link>
      : <a key={i} href={target}>{label}</a>;
  });
}

export function DocPage({ doc, t, locale }: { doc: Doc; t: Content; locale: Locale }) {
  return (
    <main className="doc">
      <div className="doc-head">
        <h1>{doc.title}</h1>
        <p>{doc.description}</p>
        {doc.updated && <p className="doc-date">{t.updatedLabel}: {doc.updated}</p>}
      </div>
      <nav className="doc-toc" aria-labelledby="toc">
        <h2 id="toc">{t.onThisPage}</h2>
        <ul>
          {doc.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}
        </ul>
      </nav>
      <div className="doc-body">
        {doc.sections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            {s.blocks.map((block, i) =>
              typeof block === "string"
                ? <p key={i}><Rich text={block} locale={locale} /></p>
                : <ul key={i}>{block.map((item, j) => <li key={j}><Rich text={item} locale={locale} /></li>)}</ul>,
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
