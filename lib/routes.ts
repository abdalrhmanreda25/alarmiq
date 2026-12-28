export const locales = ["en", "ar", "fr"] as const;
export type Locale = (typeof locales)[number];

export const pages = ["", "privacy", "terms", "delete-data", "support"] as const;
export type Page = (typeof pages)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
  fr: "Français",
};

/** English sits at the root; the other languages under /ar and /fr. */
export function href(locale: Locale, page: Page): string {
  const parts = [locale === "en" ? "" : locale, page].filter(Boolean);
  return parts.length ? `/${parts.join("/")}/` : "/";
}

export function resolve(path: string[] = []): { locale: Locale; page: Page } | null {
  const [first, ...rest] = path;
  const prefixed = first === "ar" || first === "fr";
  const locale: Locale = prefixed ? first : "en";
  const page = (prefixed ? rest : path).join("/");
  return (pages as readonly string[]).includes(page)
    ? { locale, page: page as Page }
    : null;
}
