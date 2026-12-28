import { fontClasses } from "../../lib/fonts";
import { resolve } from "../../lib/routes";
import "../globals.css";

export default async function RootLayout({ children, params }: LayoutProps<"/[[...path]]">) {
  const { path } = await params;
  const locale = resolve(path)?.locale ?? "en";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
