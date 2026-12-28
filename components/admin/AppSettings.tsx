"use client";

import type { User } from "firebase/auth";
import { useState } from "react";
import type { AppControl, AppPlatform, UpdateRule } from "../../lib/app-control-types";
import { compareVersions, isVersion } from "../../lib/versions";
import { ApiError, change, saveProblem } from "./client";
import { Confirm } from "./Confirm";
import { Icon } from "./icons";

const names: Record<AppPlatform, string> = { android: "أندرويد", ios: "آيفون" };
/** The last versions whose update screen can open over a ringing alarm. */
const coversAlarmUpTo: Record<AppPlatform, string> = { android: "1.0.4", ios: "1.0.7" };

/** Updates for each platform, and the app's own feature switches. */
export function AppSettings({ user, control }: { user: User; control: AppControl }) {
  return (
    <main className="page">
      <header>
        <h1>التطبيق</h1>
        <p>التغيير بيوصل للموبايل لما التطبيق يتفتح، وممكن ياخد لحد ساعة.</p>
      </header>
      <div className="columns">
        {(["android", "ios"] as const).map((platform) => (
          <Updates key={platform} user={user} platform={platform} saved={control.updates[platform]} store={control.stores[platform]} />
        ))}
      </div>
      <Assistant user={user} saved={control.assistant} />
    </main>
  );
}

function Updates({ user, platform, saved, store }: {
  user: User;
  platform: AppPlatform;
  saved: UpdateRule;
  store: string | null;
}) {
  const [live, setLive] = useState(saved);
  const [draft, setDraft] = useState(saved);
  const [asking, setAsking] = useState<"force" | "store" | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const dirty = draft.offered !== live.offered || draft.required !== live.required;

  const edit = (part: Partial<UpdateRule>) => {
    setStatus("");
    setDraft((old) => ({ ...old, ...part }));
  };

  async function save(storeUnknownOk = false) {
    setAsking(null);
    setSaving(true);
    setStatus("");
    try {
      const { rule } = await change<{ rule: UpdateRule }>(user, { change: "update", platform, ...draft, storeUnknownOk });
      setLive(rule);
      setDraft(rule);
      setStatus("اتحفظ.");
    } catch (error) {
      if (error instanceof ApiError && error.code === "store-unknown") setAsking("store");
      else setStatus(saveProblem(error));
    } finally {
      setSaving(false);
    }
  }

  function check() {
    for (const version of [draft.offered, draft.required]) {
      // A lone space marks a switch that is on with nothing typed yet.
      if (version && !isVersion(version.trim())) return setStatus("اكتب النسخة بالشكل ده: 1.0.4");
      if (store && version && compareVersions(version.trim(), store) > 0) {
        return setStatus(`النسخة ${version} لسه مش على المتجر. آخر نسخة هناك ${store}.`);
      }
    }
    if (draft.required && draft.required !== live.required) setAsking("force");
    else void save();
  }

  return (
    <form className="card updates" onSubmit={(event) => { event.preventDefault(); check(); }}>
      <header>
        <span className="tile"><Icon name={platform} /></span>
        <h2>{names[platform]}</h2>
        <p>{store ? <>على المتجر <bdi>{store}</bdi></> : "نسخة المتجر مش معروفة"}</p>
      </header>
      <Threshold id={`${platform}-offered`} label="تحديث اختياري" value={draft.offered} fallback={store}
        help="النسخ الأقدم من دي بيظهر لها التحديث كل ما التطبيق يتفتح، وصاحبها يقدر يأجّل."
        onChange={(offered) => edit({ offered })} />
      <Threshold id={`${platform}-required`} label="تحديث إجباري" value={draft.required} fallback={store} risky
        help="النسخ الأقدم من دي بتتقفل لحد ما صاحبها يحدّث."
        onChange={(required) => edit({ required })} />
      <footer>
        <button type="submit" className="primary" disabled={!dirty || saving}>{saving ? "جارٍ الحفظ…" : "احفظ"}</button>
        <p role="status">{status}</p>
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

function Threshold({ id, label, help, value, fallback, risky = false, onChange }: {
  id: string;
  label: string;
  help: string;
  value: string;
  fallback: string | null;
  risky?: boolean;
  onChange: (value: string) => void;
}) {
  const on = value !== "";
  return (
    <div className={`threshold ${on ? "on" : ""} ${risky ? "risky" : ""}`}>
      <input className="version" dir="ltr" inputMode="decimal" autoComplete="off" aria-label={`${label}: رقم النسخة`}
        placeholder="0.0.0" disabled={!on} value={value.trim()} onChange={(event) => onChange(event.target.value || " ")} />
      <label htmlFor={id}>{label}</label>
      <input id={id} type="checkbox" role="switch" checked={on} aria-describedby={`${id}-help`}
        onChange={(event) => onChange(event.target.checked ? fallback ?? " " : "")} />
      <p id={`${id}-help`}>{help}</p>
    </div>
  );
}

function Assistant({ user, saved }: { user: User; saved: boolean }) {
  const [on, setOn] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  async function flip(next: boolean) {
    setOn(next);
    setSaving(true);
    setStatus("");
    try {
      await change(user, { change: "assistant", on: next });
      setStatus("اتحفظ.");
    } catch (error) {
      setOn(!next);
      setStatus(saveProblem(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card feature">
      <span className="tile"><Icon name="assistant" /></span>
      <div>
        <label htmlFor="assistant">المساعد الصوتي</label>
        <p id="assistant-help">زرار المساعد في التطبيق. بيبعت الصوت لـ Google Gemini، وبيتغيّر في التطبيقات المفتوحة على طول.</p>
        <p role="status">{status}</p>
      </div>
      <input id="assistant" type="checkbox" role="switch" checked={on} disabled={saving} aria-describedby="assistant-help"
        onChange={(event) => flip(event.target.checked)} />
    </div>
  );
}
