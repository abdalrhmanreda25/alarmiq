"use client";

import type { User } from "firebase/auth";
import { useEffect, useState, type FormEvent } from "react";
import { type AppControl, type SuhoorCard, type SuhoorControl } from "../../lib/app-control-types";
import { addDays, daysBetween, ramadanStart, toDay } from "../../lib/ramadan";
import { change, saveProblem } from "./client";
import { countOf, formatLongDay } from "./format";
import { Icon } from "./icons";
import { Card, Confirm, Field, Status, Tabs, done, failed, type Note } from "./parts";

const lengths = [7, 14, 30, 45, 60];
const same = (a: SuhoorControl, b: SuhoorControl) => a.card === b.card && a.days === b.days && a.start === b.start;
export const daysText = (days: number) => countOf(days, ["يوم واحد", "يومين", "أيام", "يوم"]);

/** When the app offers the suhoor alarm, and the day Ramadan starts in it. */
export function Suhoor({ user, live, onSaved, onDirty }: {
  user: User;
  live: SuhoorControl;
  onSaved: (part: Partial<AppControl>) => void;
  onDirty: (dirty: boolean) => void;
}) {
  const [draft, setDraft] = useState(live);
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const dirty = !same(draft, live);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  const today = toDay(Date.now());
  const calendar = ramadanStart(today);
  const start = draft.start || calendar;
  const edit = (part: Partial<SuhoorControl>) => {
    setNote(null);
    setDraft((old) => ({ ...old, ...part }));
  };

  async function save() {
    setAsking(false);
    setSaving(true);
    setNote(null);
    try {
      const { suhoor } = await change<{ suhoor: SuhoorControl }>(user, { change: "suhoor", ...draft });
      setDraft(suhoor);
      onSaved({ suhoor });
      setNote(done("اتحفظ."));
    } catch (error) {
      setNote(failed(saveProblem(error)));
    } finally {
      setSaving(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (draft.start !== live.start || (draft.card === "off" && live.card !== "off")) setAsking(true);
    else void save();
  }

  const appears = addDays(start, -draft.days);
  const about: Record<SuhoorCard, string> = {
    auto: appears > today ? `هيظهر يوم ${formatLongDay(appears)}، ويختفي بعد رمضان.` : "ظاهر دلوقتي، ويختفي بعد رمضان.",
    on: "ظاهر طول السنة.",
    off: "مش ظاهر في أي مكان في التطبيق.",
  };
  return (
    <form className="suhoor" onSubmit={submit}>
      <p className="callout"><Icon name="info" /><span>بيشتغل مع التحديث الجاي للتطبيق. أندرويد 1.0.4 وآيفون 1.0.7 مفيهمش منبه السحور.</span></p>
      <div className="two-columns">
        <Card title="كارت السحور" about="في صفحة المنبهات">
          <div className="choices">
            <Tabs label="ظهور الكارت" name="suhoor-card" value={draft.card} onChange={(card) => edit({ card })}
              options={[{ value: "auto", label: "قبل رمضان" }, { value: "on", label: "على طول" }, { value: "off", label: "مقفول" }]} />
            {draft.card === "auto" && (
              <Field label="يظهر قبل رمضان بـ">
                {(control) => (
                  <select {...control} name="days" value={draft.days} onChange={(event) => edit({ days: Number(event.target.value) })}>
                    {[...new Set([...lengths, draft.days])].sort((a, b) => a - b).map((days) => <option key={days} value={days}>{daysText(days)}</option>)}
                  </select>
                )}
              </Field>
            )}
            <p className="outcome">{about[draft.card]}</p>
            <p className="hint">اللي مشغّل المنبه الكارت بيفضل عنده، والمنبه بيرن عادي مهما اخترت هنا.</p>
          </div>
        </Card>
        <Card title="أول يوم رمضان" about={`تقويم أم القرى: ${formatLongDay(calendar)}`}>
          <div className="choices">
            <Tabs label="أول يوم رمضان" name="suhoor-start" value={String(daysBetween(calendar, start))}
              onChange={(shift) => edit({ start: shift === "0" ? "" : addDays(calendar, Number(shift)) })}
              options={[{ value: "-1", label: "قبله بيوم" }, { value: "0", label: "زي التقويم" }, { value: "1", label: "بعده بيوم" }]} />
            <p className="outcome">أول سحور فجر {formatLongDay(start)}.</p>
            <p className="hint">غيّره لما الرؤية تتعلن. اللي اختار يوم بنفسه في التطبيق بيفضل على اختياره. والتغيير لرمضان ده بس.</p>
            <p className="hint">الموبايل بياخد الميعاد الجديد لما التطبيق يتفتح. ابعت <a href="#push">إشعار</a> ليلة الرؤية عشان الناس تفتحه.</p>
          </div>
        </Card>
      </div>
      <div className="actions">
        <button type="submit" className="button primary" disabled={!dirty || saving}>{saving ? "جارٍ الحفظ…" : "احفظ"}</button>
        {dirty && !saving && <button type="button" className="button" onClick={() => { setDraft(live); setNote(null); }}>إلغاء التعديل</button>}
        <Status note={note} />
      </div>
      {asking && (
        <Confirm title="تنشر التغيير ده؟" action="انشره" onYes={save} onNo={() => setAsking(false)}>
          {draft.start !== live.start && <p>منبه السحور هيبدأ فجر {formatLongDay(start)} عند كل اللي مشغّلينه، إلا اللي اختار يوم بنفسه.</p>}
          {draft.card === "off" && live.card !== "off" && <p>منبه السحور هيختفي من التطبيق عند كل اللي مش مشغّلينه.</p>}
        </Confirm>
      )}
    </form>
  );
}
