import Image from "next/image";
import Link from "next/link";
import icon from "../app/icon.png";
import type { Content } from "../content/types";
import { href, localeNames, locales, type Locale, type Page } from "../lib/routes";
import { basePath, site } from "../lib/site";

/** Plain links: a language change replaces <html lang dir>, so it reloads. */
function Languages({ locale, page }: { locale: Locale; page: Page }) {
  return (
    <div className="languages">
      {locales
        .filter((other) => other !== locale)
        .map((other) => (
          <a key={other} href={basePath + href(other, page)} lang={other} hrefLang={other}>
            {localeNames[other]}
          </a>
        ))}
    </div>
  );
}

export function Header({ t, locale, page }: { t: Content; locale: Locale; page: Page }) {
  return (
    <header className="header">
      <Link className="brand" href={href(locale, "")}>
        <Image src={icon} alt="" width={36} height={36} />
        {site.name}
      </Link>
      <nav aria-label={t.nav.menu}>
        <Link href={`${href(locale, "")}#features`}>{t.nav.features}</Link>
        <Link href={href(locale, "support")}>{t.nav.support}</Link>
        <Link href={`${href(locale, "")}#get`}>{t.nav.download}</Link>
      </nav>
      <Languages locale={locale} page={page} />
    </header>
  );
}

export function Footer({ t, locale, page }: { t: Content; locale: Locale; page: Page }) {
  return (
    <footer className="footer">
      <nav aria-label={site.name}>
        <Link href={href(locale, "privacy")}>{t.footer.privacy}</Link>
        <Link href={href(locale, "terms")}>{t.footer.terms}</Link>
        <Link href={href(locale, "delete-data")}>{t.footer.deleteData}</Link>
        <Link href={href(locale, "support")}>{t.footer.support}</Link>
      </nav>
      <Languages locale={locale} page={page} />
      <p>© 2026 {site.owner}. {t.footer.rights}</p>
    </footer>
  );
}
