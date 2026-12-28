"use client";

import type { User } from "firebase/auth";
import { useEffect, useState, type ReactNode } from "react";
import { appPlatforms, type AppControl } from "../../lib/app-control-types";
import type { Conversation } from "../../lib/support-types";
import { compareVersions } from "../../lib/versions";
import { api } from "./client";
import { DayChart } from "./DayChart";
import { countOf, formatDate, formatDateTime, languageNames, platformNames, when } from "./format";
import { Icon, type IconName } from "./icons";
import { StateBadge } from "./Messages";
import { Badge, Card, Empty, LoadError, Skeleton, pickText } from "./parts";
import { needsReply } from "./useConversations";

export function Overview({ user, control, failed, onRetry, list, visit }: {
  user: User;
  control: AppControl | null;
  failed: boolean;
  onRetry: () => void;
  list: Conversation[] | null;
  /** Goes up when the admin asks for fresh numbers. */
  visit: number;
}) {
  const [days, setDays] = useState<{ day: string; count: number }[] | null>(null);
  const [daysFailed, setDaysFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setDaysFailed(false);
    api<{ days: { day: string; count: number }[] }>(user, "stats/").then(({ days }) => setDays(days), () => setDaysFailed(true));
  }, [user, visit, attempt]);

  const waiting = list?.filter(needsReply).length ?? 0;
  const month = days?.reduce((sum, d) => sum + d.count, 0);
  const banner = control?.banner && (!control.banner.until || control.banner.until > Date.now()) ? control.banner : null;

  const todo: { icon: IconName; text: ReactNode; href: string; action: string }[] = [];
  if (waiting) {
    todo.push({ icon: "messages", text: `${countOf(waiting, ["محادثة واحدة", "محادثتين", "محادثات", "محادثة"])} مستنية ردك`, href: "#messages", action: "افتح الرسائل" });
  }
  for (const platform of control ? appPlatforms : []) {
    const { offered } = control!.updates[platform];
    const { version } = control!.stores[platform];
    if (version && offered && compareVersions(offered, version) < 0) {
      todo.push({
        icon: platform,
        text: <>{platformNames[platform]} على المتجر <bdi>{version}</bdi>، والتطبيق بيعرض التحديث لحد <bdi>{offered}</bdi> بس</>,
        href: "#updates",
        action: "عدّل التحديثات",
      });
    }
  }

  return (
    <>
      <div className="stats">
        <Stat icon="messages" label="مستنية رد" value={list && waiting} href="#messages" />
        <Stat icon="chart" label="رسائل آخر 30 يوم" value={month ?? (daysFailed ? "?" : null)} />
        <Stat icon="android" label="تحميلات أندرويد" value={control ? <span dir="ltr">{control.stores.android.downloads ?? "?"}</span> : failed ? "?" : null} />
        <Stat icon="banner" label="البانر" value={control ? (banner ? "ظاهر" : "مقفول") : failed ? "?" : null} href="#banner" />
      </div>

      <Card title="محتاج منك">
        {!control && !failed || list === null ? <Skeleton heights={[48]} /> : todo.length ? (
          <ul className="todo">
            {todo.map((item, i) => (
              <li key={i}><Icon name={item.icon} /><p>{item.text}</p><a className="button" href={item.href}>{item.action}</a></li>
            ))}
          </ul>
        ) : (
          <p className="all-good"><Icon name="success" />كله تمام، مفيش حاجة مستنياك.</p>
        )}
      </Card>

      <div className="wide-and-narrow">
        <Card title="الرسائل كل يوم" about="آخر 30 يوم">
          {daysFailed ? <LoadError onRetry={() => setAttempt((n) => n + 1)}>تعذّر تحميل الأرقام.</LoadError>
            : !days ? <Skeleton heights={[220]} />
            : month ? <DayChart days={days} />
            : <Empty icon="messages"><p>مفيش رسائل لسه. الرسم هيبان مع أول رسالة من التطبيق.</p></Empty>}
        </Card>
        <Card title="المستخدمين اللي كتبوا" about="من آخر 100 محادثة">
          {!list ? <Skeleton heights={[220]} /> : list.length ? (
            <div className="shares">
              <Shares title="الجهاز" list={list} by={(c) => (c.platform === "ios" ? "آيفون" : "أندرويد")} />
              <Shares title="اللغة" list={list} by={(c) => languageNames[c.locale] ?? c.locale} />
              <Shares title="نسخة التطبيق" list={list} by={(c) => c.version || "مش معروفة"} />
            </div>
          ) : <Empty icon="messages"><p>لما حد يكتب لك هتشوف هنا أجهزتهم ولغاتهم ونسخهم.</p></Empty>}
        </Card>
      </div>

      <Card title="حالة التطبيق" action={<a className="button" href="#updates">التحديثات</a>}>
        {failed && !control ? <LoadError onRetry={onRetry}>تعذّر تحميل إعدادات التطبيق.</LoadError> : !control ? <Skeleton heights={[120]} /> : (
          <div className="table-scroll">
            <table className="stack">
              <thead><tr><th>المنصة</th><th>على المتجر</th><th>آخر تحديث للمتجر</th><th>تحديث اختياري</th><th>تحديث إجباري</th><th>التقييم</th></tr></thead>
              <tbody>
                {appPlatforms.map((platform) => {
                  const store = control.stores[platform];
                  const { offered, required } = control.updates[platform];
                  return (
                    <tr key={platform}>
                      <th scope="row"><span className="with-icon"><Icon name={platform} />{platformNames[platform]}</span></th>
                      <td data-label="على المتجر">{store.version ? <bdi>{store.version}</bdi> : "مش معروفة"}</td>
                      <td data-label="آخر تحديث للمتجر">{store.updatedAt ? formatDate(store.updatedAt) : "مش معروف"}</td>
                      <td data-label="تحديث اختياري">{offered ? <Badge tone="accent">أقدم من <bdi>{offered}</bdi></Badge> : <Badge>مقفول</Badge>}</td>
                      <td data-label="تحديث إجباري">{required ? <Badge tone="bad">أقدم من <bdi>{required}</bdi></Badge> : <Badge>مقفول</Badge>}</td>
                      <td data-label="التقييم">{store.rating ? <><bdi>{store.rating.average.toFixed(1)}</bdi> من {store.rating.count} تقييم</> : platform === "ios" && store.version ? "مفيش تقييمات لسه" : "مش متاح"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="wide-and-narrow">
        <Card title="آخر الرسائل" action={<a className="button" href="#messages">كل الرسائل</a>}>
          {!list ? <Skeleton heights={[160]} /> : list.length ? (
            <ul className="latest">
              {list.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <a href={`#messages/${c.id}`}>
                    <Icon name={c.platform === "ios" ? "ios" : "android"} />
                    <span dir="auto">{c.lastText}</span>
                    <StateBadge conversation={c} />
                    <time dateTime={new Date(c.updatedAt).toISOString()}>{when(c.updatedAt)}</time>
                  </a>
                </li>
              ))}
            </ul>
          ) : <Empty icon="messages"><p>أي رسالة من شاشة الدعم في التطبيق هتظهر هنا.</p></Empty>}
        </Card>
        <Card title="البانر دلوقتي" action={<a className="button" href="#banner">{banner ? "عدّله" : "اعمل بانر"}</a>}>
          {!control ? <Skeleton heights={[90]} /> : banner ? (
            <div className="banner-now">
              <p><b dir="auto">{pickText(banner.title, "ar")}</b></p>
              {pickText(banner.text, "ar") && <p dir="auto">{pickText(banner.text, "ar")}</p>}
              <p>{banner.until ? `لحد ${formatDateTime(banner.until)}` : "لحد ما تشيله"}</p>
            </div>
          ) : <Empty icon="banner"><p>مفيش بانر ظاهر في التطبيق.</p></Empty>}
        </Card>
      </div>
    </>
  );
}

function Stat({ icon, label, value, href }: { icon: IconName; label: string; value: ReactNode; href?: string }) {
  const content = (
    <>
      <Icon name={icon} />
      <p>{label}</p>
      <b>{value ?? <span className="skeleton" role="status"><span className="sr">جارٍ التحميل</span></span>}</b>
    </>
  );
  return href ? <a className="card stat" href={href}>{content}</a> : <div className="card stat">{content}</div>;
}

/** How the conversations split, largest first; anything past four is one row. */
function Shares({ title, list, by }: { title: string; list: Conversation[]; by: (c: Conversation) => string }) {
  const counts = new Map<string, number>();
  for (const c of list) counts.set(by(c), (counts.get(by(c)) ?? 0) + 1);
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  const rest = sorted.slice(4).reduce((sum, [, n]) => sum + n, 0);
  const rows = rest ? [...sorted.slice(0, 4), ["غير كده", rest] as const] : sorted;
  return (
    <section>
      <h3>{title}</h3>
      <dl>
        {rows.map(([name, count]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd><i style={{ width: `${(count / list.length) * 100}%` }} /></dd>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
