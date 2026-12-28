"use client";

import type { User } from "firebase/auth";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  MAX_BANNER_TEXT,
  MAX_BANNER_TITLE,
  bannerLanguages,
  bannerStyles,
  type AppControl,
  type Banner,
  type BannerAction,
  type BannerLanguage,
  type BannerStyle,
} from "../../lib/app-control-types";
import { BannerPreview } from "./BannerPreview";
import { change, saveProblem } from "./client";
import { Confirm } from "./Confirm";
import { Icon } from "./icons";
import { Field, PageHeader, Status, done, failed, type Note } from "./parts";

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
/** Leaves the end of the banner that is up now as it is. */
const SAME_END = -1;
const date = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

type Draft = Omit<Banner, "id" | "until"> & { days: number };
const blank: Draft = { style: "info", title: {}, text: {}, action: "none", url: "", platform: "all", days: 0 };
const draftOf = (banner: Banner | null): Draft => {
  if (!banner) return blank;
  const { id: _, until, ...rest } = banner;
  return { ...rest, days: until ? SAME_END : 0 };
};

const isShowing = (banner: Banner | null) => banner && (!banner.until || banner.until > Date.now());
const filled = (texts: Banner["title"]) => bannerLanguages.filter((l) => texts[l]?.trim());
/** Two drafts that would look the same in the app. */
const same = (a: Draft, b: Draft) => {
  const plain = ({ title, text, ...rest }: Draft) =>
    JSON.stringify([bannerLanguages.map((l) => [title[l]?.trim() ?? "", text[l]?.trim() ?? ""]), rest.style, rest.action, rest.action === "link" && rest.url, rest.platform, rest.days]);
  return plain(a) === plain(b);
};

function linkProblem(url: string): string | undefined {
  if (!url.trim()) return "اكتب اللينك اللي هيتفتح.";
  try {
    if (new URL(url).protocol === "https:") return;
  } catch {}
  return "اللينك لازم يكون كامل ويبدأ بـ https://";
}

export function BannerEditor({ user, saved, onSaved, onDirty, onLeave }: {
  user: User;
  saved: Banner | null;
  onSaved: (part: Partial<AppControl>) => void;
  onDirty: (dirty: boolean) => void;
  onLeave: () => void;
}) {
  const live = isShowing(saved) ? saved : null;
  const [draft, setDraft] = useState<Draft>(() => draftOf(live));
  // What "nothing changed" means: the live banner, or the text just taken down.
  const [base, setBase] = useState(draft);
  const [language, setLanguage] = useState<BannerLanguage>("ar");
  const [errors, setErrors] = useState<{ title?: string; url?: string }>({});
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const form = useRef<HTMLFormElement>(null);

  const dirty = !same(draft, base);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  const edit = (part: Partial<Draft>) => {
    setNote(null);
    const next = { ...draft, ...part };
    setErrors((old) => ({
      title: old.title && !filled(next.title).length ? old.title : undefined,
      url: old.url && next.action === "link" ? linkProblem(next.url) : undefined,
    }));
    setDraft(next);
  };
  const write = (field: "title" | "text", value: string) => edit({ [field]: { ...draft[field], [language]: value } });

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setNote(null);
    try {
      setNote(done(await work()));
    } catch (error) {
      setNote(failed(saveProblem(error)));
    } finally {
      setBusy(false);
    }
  }

  function publish(event: FormEvent) {
    event.preventDefault();
    const found = {
      title: filled(draft.title).length ? undefined : "اكتب عنوان بلغة واحدة على الأقل.",
      url: draft.action === "link" ? linkProblem(draft.url) : undefined,
    };
    setErrors(found);
    if (found.title || found.url) {
      form.current?.querySelector<HTMLElement>(found.title ? "[name=title]" : "[name=url]")?.focus();
      return;
    }
    void run(async () => {
      const { days, ...content } = draft;
      const until = days === SAME_END ? saved?.until ?? 0 : days && Date.now() + days * DAY;
      const { banner } = await change<{ banner: Banner }>(user, { change: "banner", ...content, until });
      setDraft(draftOf(banner));
      setBase(draftOf(banner));
      onSaved({ banner });
      return "البانر اتنشر.";
    });
  }

  const takeDown = () => {
    setAsking(false);
    return run(async () => {
      await change(user, { change: "remove-banner" });
      const kept = { ...draft, days: Math.max(draft.days, 0) };
      setDraft(kept);
      setBase(kept);
      onSaved({ banner: null });
      return "البانر اتشال.";
    });
  };

  const direction = language === "ar" ? "rtl" : "ltr";
  return (
    <main className="page">
      <PageHeader title="البانر" onLeave={onLeave}>
        {!live && "مفيش بانر ظاهر دلوقتي."}
        {live && (live.until ? `ظاهر دلوقتي لحد ${date.format(live.until)}.` : "ظاهر دلوقتي لحد ما تشيله.")}
      </PageHeader>
      <div className="banner-layout">
        <BannerPreview draft={draft} language={language} />
        <form ref={form} className={`card ${dirty ? "dirty" : ""}`} noValidate onSubmit={publish}>
          <fieldset className="segments" aria-label="اللغة">
            {bannerLanguages.map((l) => (
              <label key={l}>
                <input type="radio" name="language" checked={l === language} onChange={() => setLanguage(l)} />
                <span>
                  {languageNames[l]}
                  {filled(draft.title).includes(l) && <><Icon name="success" /><span className="sr">مكتوب</span></>}
                </span>
              </label>
            ))}
          </fieldset>
          <Field label="العنوان" error={errors.title} length={draft.title[language]?.length} max={MAX_BANNER_TITLE}>
            {(control) => (
              <input {...control} type="text" name="title" dir={direction} maxLength={MAX_BANNER_TITLE} value={draft.title[language] ?? ""}
                onChange={(event) => write("title", event.target.value)} />
            )}
          </Field>
          <Field label="التفاصيل (مش لازم)" length={draft.text[language]?.length} max={MAX_BANNER_TEXT}>
            {(control) => (
              <textarea {...control} rows={3} dir={direction} maxLength={MAX_BANNER_TEXT} value={draft.text[language] ?? ""}
                onChange={(event) => write("text", event.target.value)} />
            )}
          </Field>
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

          <Field label="لما حد يدوس عليه">
            {(control) => (
              <select {...control} name="action" value={draft.action} onChange={(event) => edit({ action: event.target.value as BannerAction })}>
                {Object.entries(actionNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
              </select>
            )}
          </Field>
          {draft.action === "link" && (
            <Field label="اللينك" error={errors.url}>
              {(control) => (
                <input {...control} type="url" name="url" dir="ltr" placeholder="https://" value={draft.url}
                  onBlur={() => draft.url && setErrors((old) => ({ ...old, url: linkProblem(draft.url) }))}
                  onChange={(event) => edit({ url: event.target.value })} />
              )}
            </Field>
          )}
          <div className="pair">
            <Field label="يظهر عند">
              {(control) => (
                <select {...control} name="platform" value={draft.platform} onChange={(event) => edit({ platform: event.target.value as Banner["platform"] })}>
                  <option value="all">الكل</option>
                  <option value="android">أندرويد بس</option>
                  <option value="ios">آيفون بس</option>
                </select>
              )}
            </Field>
            <Field label="مدة الظهور">
              {(control) => (
                <select {...control} name="days" value={draft.days} onChange={(event) => edit({ days: Number(event.target.value) })}>
                  {live && live.until > 0 && <option value={SAME_END}>زي ما هي (لحد {date.format(live.until)})</option>}
                  {Object.entries(durations).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                </select>
              )}
            </Field>
          </div>
          <p className="hint">
            البانر بيظهر في النسخ الأحدث من أندرويد 1.0.4 وآيفون 1.0.7. النسخ الأقدم مش هتعرضه. كل نشر بيظهر من جديد حتى للي قفل البانر اللي قبله.
          </p>

          <footer>
            <button type="submit" className="primary" disabled={busy || Boolean(live && !dirty)}>
              {busy ? "جارٍ الحفظ…" : live ? "انشر التعديل" : "انشر البانر"}
            </button>
            {live && <button type="button" className="secondary" disabled={busy} onClick={() => setAsking(true)}>شيل البانر</button>}
            {dirty && !busy && (
              <button type="button" className="secondary" onClick={() => { setDraft(base); setErrors({}); setNote(null); }}>إلغاء التعديل</button>
            )}
            <Status note={note} />
          </footer>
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
