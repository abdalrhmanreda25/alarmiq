import type { MetadataRoute } from "next";
import { href, locales, pages } from "../lib/routes";
import { siteUrl } from "../lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((l) => pages.map((p) => ({ url: siteUrl + href(l, p) })));
}
