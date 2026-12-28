"use client";

import type { User } from "firebase/auth";
import { useState } from "react";
import {
  MAX_BANNER_TEXT,
  MAX_BANNER_TITLE,
  bannerLanguages,
  bannerStyles,
  type Banner,
  type BannerAction,
  type BannerLanguage,
  type BannerStyle,
} from "../../lib/app-control-types";
import { BannerPreview } from "./BannerPreview";
import { change, saveProblem } from "./client";
import { Confirm } from "./Confirm";
import { Icon } from "./icons";

const languageNames: Record<BannerLanguage, string> = { ar: "عربي", en: "إنجليزي", fr: "فرنسي" };
const styleNames: Record<BannerStyle, string> = { info: "معلومة", success: "خبر حلو", warning: "تنبيه", urgent: "مهم جدًا" };
const actionNames: Record<BannerAction, string> = {
  none: "ولا حاجة",
  store: "يفتح صفحة التطبيق على المتجر",
  support: "يفتح شاشة الدعم",
  link: "يفتح لينك",
};
const DAY = 86_400_000;
const durations = { 0: "لحد ما أشيله", 1: "يوم", 3: "3 أيام", 7: "أسبوع", 30: "شهر" };
const date = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

type Draft = Omit<Banner, "id" | "until">;
const blank: Draft = { style: "info", title: {}, text: {}, action: "none", url: "", platform: "all" };

export function BannerEditor({ user, live: saved }: { user: User; live: Banner | null }) {
  const [live, setLive] = useState(saved);
  const [draft, setDraft] = useState<Draft>(saved ?? blank);
  const [days, setDays] = useState(0);
  const [language, setLanguage] = useState<BannerLanguage>("ar");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState("");

  const edit = (part: Partial<Draft>) => {
    setStatus("");
    setDraft((old) => ({ ...old, ...part }));
  };
  const write = (field: "title" | "text", value: string) => edit({ [field]: { ...draft[field], [language]: value } });
  const showing = live && (!live.until || live.until > Date.now()) ? live : null;

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setStatus("");
    try {
      setStatus(await work());
    } catch (error) {
      setStatus(saveProblem(error));
    } finally {
      setBusy(false);
    }
  }

  const publish = () =>
    run(async () => {
      const until = days ? Date.now() + days * DAY : 0;
      const { banner } = await change<{ banner: Banner }>(user, { change: "banner", ...draft, until });
      setLive(banner);
      return "البانر اتنشر.";
    });

  const takeDown = () => {
    setAsking(false);
    return run(async () => {
      await change(user, { change: "remove-banner" });
      setLive(null);
      return "البانر اتشال.";
    });
  };

  return (
    <main className="page">
      <header>
        <h1>البانر</h1>
        <p>
          {!showing && "مفيش بانر ظاهر دلوقتي."}
          {showing && (showing.until ? `ظاهر دلوقتي لحد ${date.format(showing.until)}.` : "ظاهر دلوقتي لحد ما تشيله.")}
        </p>
      </header>
      <div className="banner-layout">
        <BannerPreview draft={draft} language={language} />
        <form className="card" onSubmit={(event) => { event.preventDefault(); void publish(); }}>
          <fieldset className="segments" aria-label="اللغة">
            {bannerLanguages.map((l) => (
              <label key={l}>
                <input type="radio" name="language" checked={l === language} onChange={() => setLanguage(l)} />
                <span>{languageNames[l]}</span>
              </label>
            ))}
          </fieldset>
          <label className="field">
            <span>العنوان</span>
            <input type="text" dir={language === "ar" ? "rtl" : "ltr"} maxLength={MAX_BANNER_TITLE} value={draft.title[language] ?? ""}
              onChange={(event) => write("title", event.target.value)} />
          </label>
          <label className="field">
            <span>التفاصيل</span>
            <textarea rows={3} dir={language === "ar" ? "rtl" : "ltr"} maxLength={MAX_BANNER_TEXT} value={draft.text[language] ?? ""}
              onChange={(event) => write("text", event.target.value)} />
          </label>
          <p className="hint">اللغة اللي تسيبها فاضية، أصحابها بيشوفوا الإنجليزي، ولو مش مكتوب بيشوفوا العربي.</p>

          <fieldset className="styles">
            <legend>النوع</legend>
            {bannerStyles.map((style) => (
              <label key={style} className={style}>
                <input type="radio" name="style" checked={style === draft.style} onChange={() => edit({ style })} />
                <span><Icon name={style} />{styleNames[style]}</span>
              </label>
            ))}
          </fieldset>

          <label className="field">
            <span>لما حد يدوس عليه</span>
            <select value={draft.action} onChange={(event) => edit({ action: event.target.value as BannerAction })}>
              {Object.entries(actionNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </label>
          {draft.action === "link" && (
            <label className="field">
              <span>اللينك</span>
              <input type="url" dir="ltr" required placeholder="https://" value={draft.url} onChange={(event) => edit({ url: event.target.value })} />
            </label>
          )}
          <div className="pair">
            <label className="field">
              <span>يظهر عند</span>
              <select value={draft.platform} onChange={(event) => edit({ platform: event.target.value as Banner["platform"] })}>
                <option value="all">الكل</option>
                <option value="android">أندرويد بس</option>
                <option value="ios">آيفون بس</option>
              </select>
            </label>
            <label className="field">
              <span>مدة الظهور</span>
              <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
                {Object.entries(durations).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
              </select>
            </label>
          </div>

          <footer>
            <button type="submit" className="primary" disabled={busy || !Object.values(draft.title).some((t) => t?.trim())}>
              {busy ? "جارٍ الحفظ…" : showing ? "انشر التعديل" : "انشر البانر"}
            </button>
            {showing && <button type="button" className="secondary" disabled={busy} onClick={() => setAsking(true)}>شيل البانر</button>}
            <p role="status">{status}</p>
          </footer>
          <p className="hint">
            البانر بيظهر في النسخ الأحدث من أندرويد 1.0.4 وآيفون 1.0.7. النسخ الأقدم مش هتعرضه. كل نشر بيظهر من جديد حتى للي قفل البانر اللي قبله.
          </p>
        </form>
      </div>
      {asking && (
        <Confirm title="تشيل البانر؟" action="شيله" onYes={takeDown} onNo={() => setAsking(false)}>
          <p>هيختفي من التطبيق عند الكل. الكلام هيفضل مكتوب هنا لو حبيت تنشره تاني.</p>
        </Confirm>
      )}
    </main>
  );
}
