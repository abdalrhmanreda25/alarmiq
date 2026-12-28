"use client";

import type { User } from "firebase/auth";
import { useEffect, useState, type FormEvent } from "react";
import type { AppControl, AppPlatform, UpdateRule } from "../../lib/app-control-types";
import { compareVersions, isVersion } from "../../lib/versions";
import { ApiError, change, saveProblem } from "./client";
import { Confirm } from "./Confirm";
import { Icon } from "./icons";
import { FieldError, PageHeader, Status, done, failed, type Note } from "./parts";

const names: Record<AppPlatform, string> = { android: "أندرويد", ios: "آيفون" };
/** The last versions whose update screen can open over a ringing alarm. */
const coversAlarmUpTo: Record<AppPlatform, string> = { android: "1.0.4", ios: "1.0.7" };

/** Updates for each platform, and the app's own feature switches. */
export function AppSettings({ user, control, onSaved, onDirty, onLeave }: {
  user: User;
  control: AppControl;
  onSaved: (part: Partial<AppControl>) => void;
  onDirty: (dirty: boolean) => void;
  onLeave: () => void;
}) {
  const [drafts, setDrafts] = useState(control.updates);
  const changed = (platform: AppPlatform) =>
    drafts[platform].offered !== control.updates[platform].offered || drafts[platform].required !== control.updates[platform].required;
  const dirty = changed("android") || changed("ios");
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  return (
    <main className="page">
      <PageHeader title="التطبيق" onLeave={onLeave}>التغيير بيوصل للموبايل لما التطبيق يتفتح، وممكن ياخد لحد ساعة.</PageHeader>
      <div className="columns">
        {(["android", "ios"] as const).map((platform) => (
          <Updates key={platform} user={user} platform={platform} store={control.stores[platform]} dirty={changed(platform)}
            live={control.updates[platform]} draft={drafts[platform]}
            onDraft={(rule) => setDrafts((old) => ({ ...old, [platform]: rule }))}
            onSaved={(rule) => onSaved({ updates: { ...control.updates, [platform]: rule } })} />
        ))}
      </div>
      <Assistant user={user} on={control.assistant} onSaved={(assistant) => onSaved({ assistant })} />
    </main>
  );
}

type Kind = keyof UpdateRule;

function Updates({ user, platform, live, draft, store, dirty, onDraft, onSaved }: {
  user: User;
  platform: AppPlatform;
  live: UpdateRule;
  draft: UpdateRule;
  store: string | null;
  dirty: boolean;
  onDraft: (rule: UpdateRule) => void;
  onSaved: (rule: UpdateRule) => void;
}) {
  const [errors, setErrors] = useState<Partial<Record<Kind, string>>>({});
  const [asking, setAsking] = useState<"force" | "store" | null>(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<Note>(null);

  function problem(value: string): string | undefined {
    // A lone space marks a switch that is on with nothing typed yet.
    const version = value.trim();
    if (value && !isVersion(version)) return "اكتب النسخة بالشكل ده: 1.0.4";
    if (store && version && compareVersions(version, store) > 0) return `لسه مش على المتجر. آخر نسخة هناك ${store}.`;
  }
  const check = (kind: Kind) => setErrors((old) => ({ ...old, [kind]: problem(draft[kind]) }));
  const edit = (kind: Kind, value: string) => {
    setNote(null);
    // An error goes as soon as it is fixed; a new one waits until they leave the field.
    setErrors((old) => (old[kind] ? { ...old, [kind]: problem(value) } : old));
    onDraft({ ...draft, [kind]: value });
  };

  async function save(storeUnknownOk = false) {
    setAsking(null);
    setSaving(true);
    setNote(null);
    try {
      const { rule } = await change<{ rule: UpdateRule }>(user, { change: "update", platform, ...draft, storeUnknownOk });
      onDraft(rule);
      onSaved(rule);
      setNote(done("اتحفظ."));
    } catch (error) {
      if (error instanceof ApiError && error.code === "store-unknown") setAsking("store");
      else setNote(failed(saveProblem(error)));
    } finally {
      setSaving(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = { offered: problem(draft.offered), required: problem(draft.required) };
    setErrors(found);
    const first = found.offered ? "offered" : found.required ? "required" : null;
    if (first) document.getElementById(`${platform}-${first}-version`)?.focus();
    else if (draft.required && draft.required !== live.required) setAsking("force");
    else void save();
  }

  const behind = store && isVersion(draft.offered) && compareVersions(draft.offered, store) < 0;
  return (
    <form className="card updates" noValidate onSubmit={submit}>
      <header>
        <span className="tile"><Icon name={platform} /></span>
        <h2>{names[platform]}</h2>
        <p>{store ? <>على المتجر <bdi>{store}</bdi></> : "نسخة المتجر مش معروفة"}</p>
      </header>
      <Threshold id={`${platform}-offered`} label="تحديث اختياري" value={draft.offered} fallback={store} error={errors.offered}
        help="النسخ الأقدم من دي بيظهر لها التحديث كل ما التطبيق يتفتح، وصاحبها يقدر يأجّل."
        onBlur={() => check("offered")} onChange={(value) => edit("offered", value)}>
        {behind && <button type="button" className="chip" onClick={() => edit("offered", store)}>خليها <bdi>{store}</bdi> زي المتجر</button>}
      </Threshold>
      <Threshold id={`${platform}-required`} label="تحديث إجباري" value={draft.required} fallback={store} error={errors.required} risky
        help="النسخ الأقدم من دي بتتقفل لحد ما صاحبها يحدّث."
        onBlur={() => check("required")} onChange={(value) => edit("required", value)} />
      <footer>
        <button type="submit" className="primary" disabled={!dirty || saving}>{saving ? "جارٍ الحفظ…" : "احفظ"}</button>
        {dirty && !saving && (
          <button type="button" className="secondary" onClick={() => { onDraft(live); setErrors({}); setNote(null); }}>إلغاء التعديل</button>
        )}
        <Status note={note} />
      </footer>
      {asking === "force" && (
        <Confirm title={`تقفل ${names[platform]} الأقدم من ${draft.required.trim()}؟`} action="اقفلها لحد ما تتحدّث" onYes={() => save()} onNo={() => setAsking(null)}>
          <p>أي حد على نسخة أقدم مش هيقدر يستخدم التطبيق غير لما يحدّث، ولو موبايله ما بيدعمش النسخة الجديدة هيفضل مقفول عليه.</p>
          <p>في النسخ لحد {coversAlarmUpTo[platform]}، شاشة التحديث ممكن تغطي شاشة المنبه وهو بيرن، فيقفله من الإشعار.</p>
        </Confirm>
      )}
      {asking === "store" && (
        <Confirm title="النسخة دي على المتجر فعلًا؟" action="أيوه، احفظ" onYes={() => save(true)} onNo={() => setAsking(null)}>
          <p>مقدرناش نقرا نسخة المتجر دلوقتي. افتح صفحة التطبيق واتأكد إن <bdi>{draft.offered || draft.required}</bdi> نازلة قبل ما تحفظ.</p>
        </Confirm>
      )}
    </form>
  );
}

function Threshold({ id, label, help, value, fallback, error, risky = false, children, onBlur, onChange }: {
  id: string;
  label: string;
  help: string;
  value: string;
  fallback: string | null;
  error?: string;
  risky?: boolean;
  children?: React.ReactNode;
  onBlur: () => void;
  onChange: (value: string) => void;
}) {
  const on = value !== "";
  return (
    <div className={`threshold ${on ? "on" : ""} ${risky ? "risky" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="checkbox" role="switch" checked={on} aria-describedby={`${id}-help`}
        onChange={(event) => onChange(event.target.checked ? fallback ?? " " : "")} />
      <div className="version-row">
        <input id={`${id}-version`} className="version" dir="ltr" inputMode="decimal" autoComplete="off" aria-label={`${label}: رقم النسخة`}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
          placeholder="0.0.0" disabled={!on} value={value.trim()} onBlur={onBlur} onChange={(event) => onChange(event.target.value || " ")} />
        {children}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      <p id={`${id}-help`}>{help}</p>
    </div>
  );
}

function Assistant({ user, on, onSaved }: { user: User; on: boolean; onSaved: (on: boolean) => void }) {
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [note, setNote] = useState<Note>(null);

  async function flip(next: boolean) {
    setWanted(next);
    setNote(null);
    try {
      await change(user, { change: "assistant", on: next });
      onSaved(next);
      setNote(done(next ? "المساعد اتفتح." : "المساعد اتقفل."));
    } catch (error) {
      setNote(failed(saveProblem(error)));
    } finally {
      setWanted(null);
    }
  }

  return (
    <div className="card feature">
      <span className="tile"><Icon name="assistant" /></span>
      <div>
        <label htmlFor="assistant">المساعد الصوتي</label>
        <p id="assistant-help">زرار المساعد في التطبيق. بيبعت الصوت لـ Google Gemini، وبيتغيّر في التطبيقات المفتوحة على طول.</p>
        <Status note={note} />
      </div>
      <input id="assistant" type="checkbox" role="switch" checked={wanted ?? on} disabled={wanted !== null} aria-describedby="assistant-help"
        onChange={(event) => flip(event.target.checked)} />
    </div>
  );
}
