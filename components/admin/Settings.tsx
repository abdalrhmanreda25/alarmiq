"use client";

import type { User } from "firebase/auth";
import { useState } from "react";
import type { AppControl } from "../../lib/app-control-types";
import { firebaseConfig } from "../../lib/firebase-config";
import { site } from "../../lib/site";
import { change, saveProblem } from "./client";
import { Icon } from "./icons";
import { Card, Status, Tabs, done, failed, type Note } from "./parts";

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

export function Settings({ user, control, theme, onTheme, onSaved, onLeave }: {
  user: User;
  control: AppControl;
  theme: Theme;
  onTheme: (theme: Theme) => void;
  onSaved: (part: Partial<AppControl>) => void;
  onLeave: () => void;
}) {
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [note, setNote] = useState<Note>(null);

  async function flip(next: boolean) {
    setWanted(next);
    setNote(null);
    try {
      await change(user, { change: "assistant", on: next });
      onSaved({ assistant: next });
      setNote(done(next ? "المساعد اتفتح." : "المساعد اتقفل."));
    } catch (error) {
      setNote(failed(saveProblem(error)));
    } finally {
      setWanted(null);
    }
  }

  return (
    <div className="settings">
      <Card title="مميزات التطبيق">
        <div className="row">
          <Icon name="assistant" />
          <div>
            <label htmlFor="assistant">المساعد الصوتي</label>
            <p id="assistant-help">زرار المساعد في التطبيق. بيبعت الصوت لـ Google Gemini، وبيتغيّر في التطبيقات المفتوحة على طول.</p>
          </div>
          <input id="assistant" type="checkbox" role="switch" checked={wanted ?? control.assistant} disabled={wanted !== null} aria-describedby="assistant-help"
            onChange={(event) => flip(event.target.checked)} />
        </div>
        <Status note={note} />
      </Card>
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
