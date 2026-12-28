import localFont from "next/font/local";
import { resolve } from "../../lib/routes";
import "../globals.css";

// The app's own typefaces. Outfit has no Arabic, so Arabic text falls through
// to Tajawal. adjustFontFallback is off because it would slip Arial, which
// does have Arabic, in between the two.
const outfit = localFont({
  src: "../../fonts/Outfit-Variable.ttf",
  weight: "100 900",
  variable: "--outfit",
  adjustFontFallback: false,
});
const tajawal = localFont({
  src: [
    { path: "../../fonts/Tajawal-Regular.ttf", weight: "400" },
    { path: "../../fonts/Tajawal-Medium.ttf", weight: "500" },
    { path: "../../fonts/Tajawal-Bold.ttf", weight: "700" },
  ],
  variable: "--tajawal",
  adjustFontFallback: false,
  preload: false,
});

export default async function RootLayout({ children, params }: LayoutProps<"/[[...path]]">) {
  const { path } = await params;
  const locale = resolve(path)?.locale ?? "en";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${outfit.variable} ${tajawal.variable}`}>
      <body>{children}</body>
    </html>
  );
}
