"use client";

import type { User } from "firebase/auth";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { appPlatforms, featureNames, type AppControl, type Edition } from "../../lib/app-control-types";
import { ApiError, api, change, saveProblem } from "./client";
import { featureText } from "./Features";
import { formatDateTime, formatLongDay, platformNames } from "./format";
import { Icon } from "./icons";
import { Badge, Card, Confirm, Empty, LoadError, Skeleton, Status, done, failed, pickText, type Note } from "./parts";
import { daysText } from "./Suhoor";

type Settings = Omit<AppControl, "stores">;

/** What someone would notice changed in the app, from [before] to [after]. */
function differences(before: Settings, after: Settings): ReactNode[] {
  const found: ReactNode[] = [];
  for (const platform of appPlatforms) {
    for (const [kind, name] of [["offered", "الاختياري"], ["required", "الإجباري"]] as const) {
      const [from, to] = [before.updates[platform][kind], after.updates[platform][kind]];
      if (from === to) continue;
      const what = `تحديث ${platformNames[platform]} ${name}`;
      found.push(!to ? `${what} اتقفل` : from ? <>{what} من <bdi>{from}</bdi> إلى <bdi>{to}</bdi></> : <>{what} اتفتح على <bdi>{to}</bdi></>);
    }
  }
  if (before.banner?.id !== after.banner?.id) {
    found.push(after.banner ? <>البانر: <span dir="auto">{pickText(after.banner.title, "ar")}</span></> : "البانر اتشال");
  }
  if (before.assistant !== after.assistant) found.push(after.assistant ? "المساعد الصوتي اتفتح" : "المساعد الصوتي اتقفل");
  for (const name of featureNames) {
    if (before.features[name] !== after.features[name]) found.push(`${featureText[name].label}: ${after.features[name] ? "اتفتح" : "اتقفل"}`);
  }
  const [was, is] = [before.suhoor, after.suhoor];
  if (was.card !== is.card || (is.card === "auto" && was.days !== is.days)) {
    found.push({ auto: `كارت السحور يظهر قبل رمضان بـ${daysText(is.days)}`, on: "كارت السحور ظاهر على طول", off: "كارت السحور اتقفل" }[is.card]);
  }
  if (was.start !== is.start) found.push(is.start ? `أول رمضان ${formatLongDay(is.start)}` : "أول رمضان رجع زي التقويم");
  return found;
}

export function History({ user, control, active, visit, onRestored }: {
  user: User;
  control: AppControl | null;
  active: boolean;
  visit: number;
  onRestored: () => Promise<void>;
}) {
  const [editions, setEditions] = useState<Edition[] | null>(null);
  const [unreachable, setUnreachable] = useState(false);
  const [asking, setAsking] = useState<{ edition: Edition; storeUnknown: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const load = useCallback(async () => {
    setUnreachable(false);
    try {
      setEditions((await api<{ editions: Edition[] }>(user, "history/")).editions);
    } catch {
      setUnreachable(true);
    }
  }, [user]);
  // Opened again, or saved from another page: read it afresh.
  useEffect(() => {
    if (active) void load();
  }, [active, visit, load]);

  async function restore({ edition, storeUnknown }: { edition: Edition; storeUnknown: boolean }) {
    setAsking(null);
    setBusy(true);
    setNote(null);
    try {
      await change(user, { change: "restore", version: edition.version, storeUnknownOk: storeUnknown });
      setNote(done(`الإعدادات رجعت زي ما كانت في ${formatDateTime(edition.at)}.`));
      await Promise.all([load(), onRestored()]);
    } catch (error) {
      if (error instanceof ApiError && error.code === "store-unknown") setAsking({ edition, storeUnknown: true });
      else setNote(failed(saveProblem(error)));
    } finally {
      setBusy(false);
    }
  }

  // The server leaves out a banner whose time has passed.
  const restorable = (settings: Settings): Settings =>
    settings.banner?.until && settings.banner.until <= Date.now() ? { ...settings, banner: null } : settings;
  const undone = asking?.edition.settings && control ? differences(control, restorable(asking.edition.settings)) : [];
  return (
    <Card title="آخر 20 تغيير" about="من اللوحة دي أو من Firebase نفسه">
      <Status note={note} />
      {unreachable ? <LoadError onRetry={load}>تعذّر تحميل السجل.</LoadError> : !editions ? <Skeleton heights={[56, 56, 56]} />
        : !editions.length ? <Empty icon="history"><p>لسه ما اتنشرش أي تغيير.</p></Empty>
        : (
          <ol className="timeline">
            {editions.map((edition, i) => {
              const before = editions[i + 1]?.settings;
              const changes = edition.settings && before ? differences(before, edition.settings) : null;
              const useful = i > 0 && edition.settings && control && differences(control, restorable(edition.settings)).length > 0;
              return (
                <li key={edition.version}>
                  <div>
                    {changes?.length ? <ul>{changes.map((text, n) => <li key={n}>{text}</li>)}</ul>
                      : <p>{!edition.settings ? "Firebase ما بقاش محتفظ بتفاصيله" : changes ? "تغيير مش من إعدادات اللوحة" : "أقدم إعدادات ظاهرة هنا"}</p>}
                    <small>{formatDateTime(edition.at)}، {edition.fromPanel ? "من اللوحة" : "من Firebase"}</small>
                  </div>
                  {i === 0 ? <Badge tone="good">شغال دلوقتي</Badge> : useful && (
                    <button type="button" className="button" disabled={busy} onClick={() => setAsking({ edition, storeUnknown: false })}><Icon name="restore" />ارجع له</button>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      {asking && (
        <Confirm title={asking.storeUnknown ? "نسخة المتجر مش معروفة، تكمّل؟" : "ترجع للإعدادات دي؟"} action="ارجع لها" onYes={() => restore(asking)} onNo={() => setAsking(null)}>
          {asking.storeUnknown && <p>اتأكد إن النسخ المكتوبة تحت نازلة على المتجر، وإلا الناس مش هتعرف تحدّث.</p>}
          <p>ده اللي هيتغير في التطبيق عند المستخدمين:</p>
          <ul>{undone.map((text, n) => <li key={n}>{text}</li>)}</ul>
        </Confirm>
      )}
    </Card>
  );
}
