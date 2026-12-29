"use client";

import type { User } from "firebase/auth";
import { firebaseConfig } from "../../lib/firebase-config";
import { site } from "../../lib/site";
import { Icon } from "./icons";
import { Card, Tabs } from "./parts";

export type Theme = "auto" | "light" | "dark";
const THEME_KEY = "admin-theme";
export const savedTheme = (): Theme => {
  const value = typeof localStorage === "undefined" ? null : localStorage.getItem(THEME_KEY);
  return value === "light" || value === "dark" ? value : "auto";
};
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
}

const links = [
  { name: "التطبيق على Google Play", url: site.playUrl },
  { name: "التطبيق على App Store", url: site.appStoreUrl },
  { name: "Google Play Console", url: "https://play.google.com/console" },
  { name: "App Store Connect", url: "https://appstoreconnect.apple.com" },
  { name: "Firebase", url: `https://console.firebase.google.com/project/${firebaseConfig.projectId}/overview` },
  { name: "Vercel", url: "https://vercel.com/dashboard" },
];

export function Settings({ user, theme, onTheme, onLeave }: {
  user: User;
  theme: Theme;
  onTheme: (theme: Theme) => void;
  onLeave: () => void;
}) {
  return (
    <div className="settings">
      <Card title="شكل اللوحة">
        <Tabs label="شكل اللوحة" name="theme" value={theme} onChange={onTheme}
          options={[{ value: "auto", label: "زي الجهاز" }, { value: "light", label: <><Icon name="sun" />فاتح</> }, { value: "dark", label: <><Icon name="moon" />غامق</> }]} />
      </Card>
      <Card title="الحساب">
        <div className="row">
          <div><b><bdi>{user.email}</bdi></b><p>الحساب الوحيد المسموح له يدخل. بيتغيّر من <bdi>ADMIN_EMAIL</bdi> في Vercel.</p></div>
          <button type="button" className="button" onClick={onLeave}>تسجيل الخروج</button>
        </div>
      </Card>
      <Card title="روابط سريعة">
        <ul className="links">
          {links.map(({ name, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer"><span>{name}</span><Icon name="external" /></a></li>)}
        </ul>
      </Card>
    </div>
  );
}
