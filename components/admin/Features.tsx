"use client";

import type { User } from "firebase/auth";
import { useState } from "react";
import type { AppControl, Feature, Features as Switches } from "../../lib/app-control-types";
import { change, saveProblem } from "./client";
import { Icon } from "./icons";
import { Card, Status, done, failed, type Note } from "./parts";

/** What each switch is called, and what the app does with it off. */
export const featureText: Record<Feature, { label: string; about: string }> = {
  metaSharing: { label: "المشاركة مع Meta", about: "بيظهر للمستخدم اختيار المشاركة في إعدادات التطبيق. ما بيتبعتش حاجة غير لما يوافق بنفسه. لو قفلته، الاختيار بيختفي، والإرسال بيقف عند كل واحد لما التطبيق ياخد التغيير." },
  fajr: { label: "منبه الفجر", about: "الكارت في صفحة المنبهات. اللي مشغّله بيفضل عنده." },
  trip: { label: "منبه الرحلة", about: "الصفحة في الشريط اللي تحت. لو فيه رحلة شغالة، بتفضل ظاهرة لحد ما تخلص." },
  barcode: { label: "تحدي الباركود", about: "المنبهات اللي عليها التحدي بتفضل تطلبه." },
  shake: { label: "تحدي الهز", about: "المنبهات اللي عليها التحدي بتفضل تطلبه." },
  recordVoice: { label: "تسجيل صوت للمنبه", about: "الأصوات اللي اتسجلت قبل كده بتفضل موجودة وبترن." },
  wakeCheck: { label: "سؤال «صحيت بجد؟»", about: "المنبهات اللي متظبط عليها بتفضل تسأل." },
  worldClock: { label: "الساعة العالمية", about: "الصفحة في الشريط اللي تحت." },
  gameTimer: { label: "تايمر الألعاب", about: "في القايمة اللي فوق في صفحة المنبهات." },
  sleepInsights: { label: "إحصائيات النوم", about: "في القايمة اللي فوق في صفحة المنبهات." },
};

const alarms: Feature[] = ["fajr", "trip", "barcode", "shake", "recordVoice", "wakeCheck"];
const tools: Feature[] = ["worldClock", "gameTimer", "sleepInsights"];

/** The switches for parts of the app. Each one is published as it is flipped. */
export function Features({ user, control, onSaved }: {
  user: User;
  control: AppControl;
  onSaved: (part: Partial<AppControl>) => void;
}) {
  const [saving, setSaving] = useState<{ name: Feature | "assistant"; on: boolean } | null>(null);
  const [note, setNote] = useState<{ card: string; note: Note }>({ card: "", note: null });

  async function flip(card: string, name: Feature | "assistant", on: boolean) {
    setSaving({ name, on });
    setNote({ card, note: null });
    const label = name === "assistant" ? "المساعد الصوتي" : featureText[name].label;
    try {
      if (name === "assistant") {
        await change(user, { change: "assistant", on });
        onSaved({ assistant: on });
      } else {
        const { features } = await change<{ features: Switches }>(user, { change: "feature", feature: name, on });
        onSaved({ features });
      }
      setNote({ card, note: done(`${label}: ${on ? "اتفتح" : "اتقفل"}.`) });
    } catch (error) {
      setNote({ card, note: failed(saveProblem(error)) });
    } finally {
      setSaving(null);
    }
  }

  // One at a time: each save publishes a new edition of the settings.
  const row = (card: string, name: Feature | "assistant", label: string, about: string, live: boolean) => (
    <div className="row" key={name}>
      <div>
        <label htmlFor={`feature-${name}`}>{label}</label>
        <p id={`feature-${name}-about`}>{about}</p>
      </div>
      <input id={`feature-${name}`} type="checkbox" role="switch" checked={saving?.name === name ? saving.on : live} disabled={saving !== null}
        aria-describedby={`feature-${name}-about`} onChange={(event) => flip(card, name, event.target.checked)} />
    </div>
  );
  const status = (card: string) => <Status note={note.card === card ? note.note : null} />;
  const feature = (card: string, name: Feature) => row(card, name, featureText[name].label, featureText[name].about, control.features[name]);

  return (
    <>
      <p className="callout"><Icon name="info" /><span>المفاتيح دي بتشتغل مع التحديث الجاي للتطبيق، ما عدا المساعد الصوتي فشغال من دلوقتي.</span></p>
      <div className="two-columns">
        <div className="stacked">
          <Card title="الخصوصية" about="من التحديث الجاي، المستخدم بيوافق بنفسه قبل ما أي واحدة تشتغل">
            <div className="rows">
              {feature("privacy", "metaSharing")}
              {row("privacy", "assistant", "المساعد الصوتي", "زرار المساعد في صفحة المنبهات. بيبعت الصوت لـ Google Gemini.", control.assistant)}
            </div>
            {status("privacy")}
          </Card>
          <Card title="أدوات تانية">
            <div className="rows">{tools.map((name) => feature("tools", name))}</div>
            {status("tools")}
          </Card>
        </div>
        <Card title="المنبهات" about="القفل بيخفي الاختيار بس، وما بيوقفش منبه متظبط">
          <div className="rows">{alarms.map((name) => feature("alarms", name))}</div>
          {status("alarms")}
        </Card>
      </div>
    </>
  );
}
