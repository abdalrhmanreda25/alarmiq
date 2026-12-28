import type { Metadata } from "next";
import { fontClasses } from "../../lib/fonts";
import "./admin.css";

export const metadata: Metadata = {
  title: "رسائل الدعم | Alarmiq",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
