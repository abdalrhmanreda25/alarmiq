"use client";

import { useState } from "react";
import type { Banner, BannerLanguage } from "../../lib/app-control-types";
import { Icon } from "./icons";
import { Card, Tabs, pickText as pick } from "./parts";

/** The words the app itself shows, so the preview reads like the real screen. */
const words = {
  ar: { alarms: "المنبهات", active: "2 من 2 نشطة", first: "روتين الصباح", second: "الجيم", store: "تحديث الآن", support: "راسلنا", link: "اعرف المزيد", empty: "عنوان البانر" },
  en: { alarms: "Alarms", active: "2 of 2 active", first: "Morning routine", second: "Gym", store: "Update Now", support: "Write to us", link: "Learn more", empty: "Banner title" },
  fr: { alarms: "Alarmes", active: "2 sur 2 actives", first: "Routine du matin", second: "Sport", store: "Mettre à jour", support: "Nous écrire", link: "En savoir plus", empty: "Titre du bandeau" },
};

export function BannerPreview({ draft, language }: { draft: Pick<Banner, "style" | "title" | "text" | "action">; language: BannerLanguage }) {
  const [scheme, setScheme] = useState<"light" | "dark">(() => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const t = words[language];
  const text = pick(draft.text, language);
  return (
    <Card title="شكله في التطبيق" className="preview-card">
      <Tabs<"light" | "dark"> label="وضع المعاينة" name="scheme" value={scheme} onChange={setScheme}
        options={[{ value: "light", label: <><Icon name="sun" />فاتح</> }, { value: "dark", label: <><Icon name="moon" />غامق</> }]} />
      <figure className={`phone ${scheme}`} lang={language} dir={language === "ar" ? "rtl" : "ltr"} aria-label="شكل البانر في التطبيق">
        <div className="screen">
          <p className="screen-title">{t.alarms}</p>
          <p className="screen-sub">{t.active}</p>
          <div className={`app-banner ${draft.style}`}>
            <Icon name={draft.style} />
            <div>
              <p className="app-banner-title">{pick(draft.title, language) || t.empty}</p>
              {text && <p>{text}</p>}
              {draft.action !== "none" && <p className="app-banner-action">{t[draft.action]}</p>}
            </div>
            <span className="close" />
          </div>
          {[["06:30", t.first], ["05:45", t.second]].map(([at, name]) => (
            <div className="app-alarm" key={at} aria-hidden="true">
              <div><b dir="ltr">{at}</b><span>{name}</span></div>
              <i />
            </div>
          ))}
        </div>
      </figure>
    </Card>
  );
}
