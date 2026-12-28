import localFont from "next/font/local";

// The app's own typefaces. Outfit has no Arabic, so Arabic text falls through
// to Tajawal. adjustFontFallback is off because it would slip Arial, which
// does have Arabic, in between the two.
const outfit = localFont({
  src: "../fonts/Outfit-Variable.ttf",
  weight: "100 900",
  variable: "--outfit",
  adjustFontFallback: false,
});
const tajawal = localFont({
  src: [
    { path: "../fonts/Tajawal-Regular.ttf", weight: "400" },
    { path: "../fonts/Tajawal-Medium.ttf", weight: "500" },
    { path: "../fonts/Tajawal-Bold.ttf", weight: "700" },
  ],
  variable: "--tajawal",
  adjustFontFallback: false,
  preload: false,
});

export const fontClasses = `${outfit.variable} ${tajawal.variable}`;
