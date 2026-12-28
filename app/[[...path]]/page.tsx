import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Footer, Header } from "../../components/Chrome";
import { DocPage } from "../../components/DocPage";
import { Home } from "../../components/Home";
import { content } from "../../content";
import { href, locales, pages, resolve } from "../../lib/routes";
import { site, siteUrl } from "../../lib/site";

// One route serves every page in every language, so the language can set
// <html lang dir> while English keeps its short addresses.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    pages.map((page) => ({ path: href(locale, page).split("/").filter(Boolean) })),
  );
}

export const viewport: Viewport = { themeColor: "#14142b" };

export async function generateMetadata({ params }: PageProps<"/[[...path]]">): Promise<Metadata> {
  const route = resolve((await params).path);
  if (!route) return {};
  const { locale, page } = route;
  const t = content[locale];
  const title = page ? `${t.docs[page].title} | ${site.name}` : `${site.name}: ${t.home.title}`;
  const description = page ? t.docs[page].description : t.description;
  const url = siteUrl + href(locale, page);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(locales.map((l) => [l, siteUrl + href(l, page)])),
    },
    openGraph: { title, description, url, siteName: site.name, locale, images: [`${siteUrl}/og.png`] },
  };
}

export default async function Page({ params }: PageProps<"/[[...path]]">) {
  const route = resolve((await params).path);
  if (!route) notFound();
  const { locale, page } = route;
  const t = content[locale];
  return (
    <>
      {page ? (
        <>
          <Header t={t} locale={locale} page={page} />
          <DocPage doc={t.docs[page]} t={t} locale={locale} />
        </>
      ) : (
        <Home t={t} locale={locale} />
      )}
      <Footer t={t} locale={locale} page={page} />
    </>
  );
}
