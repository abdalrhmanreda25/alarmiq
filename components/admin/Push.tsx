"use client";

import type { User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { bannerLanguages, type BannerLanguage } from "../../lib/app-control-types";
import { MAX_PUSH_TEXT, MAX_PUSH_TITLE, type Broadcast, type PushAction } from "../../lib/broadcast-types";
import { ApiError, api, saveProblem } from "./client";
import { formatDateTime, newId } from "./format";
import { Icon } from "./icons";
import { Badge, Card, Confirm, Empty, Field, LanguageTabs, LoadError, Skeleton, Status, done, failed, linkProblem, pickText, type Note, type Tone } from "./parts";

const actionNames: Record<PushAction, string> = { none: "يفتح التطبيق", support: "يفتح شاشة الدعم", link: "يفتح لينك" };
const audienceNames: Record<Broadcast["platform"], string> = { all: "كل المستخدمين", android: "مستخدمين أندرويد", ios: "مستخدمين آيفون" };
const results: Record<Broadcast["result"], { label: string; tone: Tone }> = {
  sending: { label: "مش مؤكد", tone: "warn" },
  sent: { label: "اتبعت", tone: "good" },
  partly: { label: "اتبعت لجزء", tone: "warn" },
  failed: { label: "ما اتبعتش", tone: "bad" },
};

type Draft = Pick<Broadcast, "title" | "text" | "action" | "url" | "platform">;
const blank: Draft = { title: {}, text: {}, action: "none", url: "", platform: "all" };

/** Notifications to everyone, and the ones sent before. */
export function Push({ user, visit, onDirty }: { user: User; visit: number; onDirty: (dirty: boolean) => void }) {
  const [draft, setDraft] = useState<Draft>(blank);
  const [language, setLanguage] = useState<BannerLanguage>("ar");
  const [errors, setErrors] = useState<{ title?: string; url?: string }>({});
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const [sent, setSent] = useState<Broadcast[] | null>(null);
  const [unreachable, setUnreachable] = useState(false);
  // One id until it goes through: the server takes each id once, so trying
  // again after a lost answer cannot notify everyone twice.
  const id = useRef(newId());
  const form = useRef<HTMLFormElement>(null);

  const load = useCallback(() => {
    setUnreachable(false);
    return api<{ broadcasts: Broadcast[] }>(user, "broadcasts/").then(({ broadcasts }) => setSent(broadcasts), () => setUnreachable(true));
  }, [user]);
  useEffect(() => void load(), [load, visit]);

  const written = bannerLanguages.some((l) => draft.title[l]?.trim() || draft.text[l]?.trim());
  useEffect(() => onDirty(written), [written, onDirty]);

  const edit = (part: Partial<Draft>) => {
    setNote(null);
    setErrors({});
    setDraft((old) => ({ ...old, ...part }));
  };
  const write = (field: "title" | "text", value: string) => edit({ [field]: { ...draft[field], [language]: value } });

  function check(event: FormEvent) {
    event.preventDefault();
    const found = {
      title: bannerLanguages.some((l) => draft.title[l]?.trim()) ? undefined : "اكتب عنوان بلغة واحدة على الأقل.",
      url: draft.action === "link" ? linkProblem(draft.url) : undefined,
    };
    setErrors(found);
    if (found.title || found.url) form.current?.querySelector<HTMLElement>(found.title ? "[name=title]" : "[name=url]")?.focus();
    else setAsking(true);
  }

  async function send() {
    setAsking(false);
    setBusy(true);
    setNote(null);
    try {
      const { broadcast } = await api<{ broadcast: Broadcast }>(user, "broadcasts/", { method: "POST", body: JSON.stringify({ ...draft, id: id.current }) });
      id.current = newId();
      setSent((old) => [broadcast, ...(old ?? [])]);
      if (broadcast.result === "sent") {
        setDraft(blank);
        setNote(done("الإشعار اتبعت."));
      } else {
        setNote(failed(broadcast.result === "partly" ? "وصل لجزء من المستخدمين بس. لو بعته تاني هيتكرر عند الجزء ده." : "Google رفض الإشعار، فمحدش استلمه. جرّب تاني."));
      }
    } catch (error) {
      if (error instanceof ApiError && error.code === "already-sent") {
        id.current = newId();
        setDraft(blank);
        setNote(done("الإشعار ده اتبعت من المرة اللي فاتت."));
        void load();
      } else {
        setNote(failed(error instanceof ApiError ? saveProblem(error) : "الاتصال اتقطع. دوس إرسال تاني، ومش هيتكرر لو كان اتبعت."));
      }
    } finally {
      setBusy(false);
    }
  }

  const direction = language === "ar" ? "rtl" : "ltr";
  return (
    <>
      <p className="callout"><Icon name="info" /><span>بيوصل للي عنده نسخة أحدث من أندرويد 1.0.4 وآيفون 1.0.7، وسامح بالإشعارات. النسخ المنشورة دلوقتي مش هتستلمه.</span></p>
      <div className="editor">
        <Card title="إشعار جديد">
          <form ref={form} className="form" noValidate onSubmit={check}>
            <LanguageTabs name="push-language" written={draft.title} value={language} onChange={setLanguage} />
            <Field label="العنوان" error={errors.title} length={draft.title[language]?.length} max={MAX_PUSH_TITLE}>
              {(control) => <input {...control} name="title" dir={direction} maxLength={MAX_PUSH_TITLE} value={draft.title[language] ?? ""} onChange={(e) => write("title", e.target.value)} />}
            </Field>
            <Field label="النص (مش لازم)" length={draft.text[language]?.length} max={MAX_PUSH_TEXT}>
              {(control) => <textarea {...control} name="text" rows={3} dir={direction} maxLength={MAX_PUSH_TEXT} value={draft.text[language] ?? ""} onChange={(e) => write("text", e.target.value)} />}
            </Field>
            <p className="hint">كل واحد بيوصله الإشعار بلغته. اللغة الفاضية بيوصل أصحابها الإنجليزي، ولو مش مكتوب العربي.</p>
            <div className="pair">
              <Field label="يوصل لمين">
                {(control) => (
                  <select {...control} name="platform" value={draft.platform} onChange={(e) => edit({ platform: e.target.value as Broadcast["platform"] })}>
                    {Object.entries(audienceNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                  </select>
                )}
              </Field>
              <Field label="لما حد يدوس عليه">
                {(control) => (
                  <select {...control} name="action" value={draft.action} onChange={(e) => edit({ action: e.target.value as PushAction })}>
                    {Object.entries(actionNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                  </select>
                )}
              </Field>
            </div>
            {draft.action === "link" && (
              <Field label="اللينك" error={errors.url}>
                {(control) => <input {...control} type="url" name="url" dir="ltr" placeholder="https://" value={draft.url} onChange={(e) => edit({ url: e.target.value })} />}
              </Field>
            )}
            <div className="actions">
              <button type="submit" className="button primary" disabled={busy}>{busy ? "جارٍ الإرسال…" : "إرسال الإشعار"}</button>
              {written && !busy && <button type="button" className="button" onClick={() => edit(blank)}>امسح الكلام</button>}
              <Status note={note} />
            </div>
          </form>
        </Card>
        <Card title="شكله على الموبايل" className="preview-card">
          <div className="push-preview" dir={direction} lang={language}>
            <span className="app-mark" />
            <div>
              <small>Alarmiq</small>
              <b>{pickText(draft.title, language) || { ar: "عنوان الإشعار", en: "Notification title", fr: "Titre de la notification" }[language]}</b>
              {pickText(draft.text, language) && <p>{pickText(draft.text, language)}</p>}
            </div>
          </div>
        </Card>
      </div>

      <Card title="اللي اتبعت قبل كده">
        {unreachable ? <LoadError onRetry={load}>تعذّر تحميل الإشعارات.</LoadError> : !sent ? <Skeleton heights={[48, 48]} /> : !sent.length ? (
          <Empty icon="push"><p>لسه ما بعتش أي إشعار من هنا.</p></Empty>
        ) : (
          <div className="table-scroll">
            <table className="stack">
              <thead><tr><th>الإشعار</th><th>لمين</th><th>الحالة</th><th>الوقت</th></tr></thead>
              <tbody>
                {sent.map((b) => (
                  <tr key={b.id}>
                    <th scope="row"><span dir="auto">{pickText(b.title, "ar")}</span>{pickText(b.text, "ar") && <small dir="auto">{pickText(b.text, "ar")}</small>}</th>
                    <td data-label="لمين">{audienceNames[b.platform]}</td>
                    <td data-label="الحالة"><Badge tone={results[b.result].tone}>{results[b.result].label}</Badge></td>
                    <td data-label="الوقت">{formatDateTime(b.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {asking && (
        <Confirm title={`تبعت الإشعار لـ${audienceNames[draft.platform]}؟`} action="ابعته دلوقتي" onYes={send} onNo={() => setAsking(false)}>
          <p><b dir="auto">{pickText(draft.title, "ar")}</b></p>
          <p>هيوصل على طول ومش هتقدر ترجّعه. على أندرويد ممكن يعمل صوت، فابعته في وقت الناس صاحية فيه.</p>
        </Confirm>
      )}
    </>
  );
}
