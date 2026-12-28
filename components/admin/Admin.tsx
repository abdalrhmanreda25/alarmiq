"use client";

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { useCallback, useEffect, useState } from "react";
import type { AppControl } from "../../lib/app-control-types";
import { AppSettings } from "./AppSettings";
import { BannerEditor } from "./BannerEditor";
import { api, auth } from "./client";
import { Icon, type IconName } from "./icons";
import { Messages } from "./Messages";

const tabs = {
  messages: { label: "الرسائل", icon: "messages", iconOn: "messagesOn" },
  banner: { label: "البانر", icon: "banner", iconOn: "bannerOn" },
  app: { label: "التطبيق", icon: "app", iconOn: "appOn" },
} satisfies Record<string, { label: string; icon: IconName; iconOn: IconName }>;
type Tab = keyof typeof tabs;

/** The control panel: sign in, then support messages and the app's switches. */
export function Admin() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [problem, setProblem] = useState("");

  useEffect(() => onAuthStateChanged(auth(), setUser), []);

  async function signIn() {
    setProblem("");
    try {
      await signInWithPopup(auth(), new GoogleAuthProvider().setCustomParameters({ prompt: "select_account" }));
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      setProblem(
        code === "auth/popup-blocked"
          ? "المتصفح منع نافذة الدخول. اسمح بالنوافذ المنبثقة وجرّب تاني."
          : `الدخول ما نجحش (${code ?? "خطأ غير معروف"}). جرّب تاني.`,
      );
    }
  }

  if (user === undefined) return <main className="gate" aria-busy="true" />;
  if (user) return <Panel key={user.uid} user={user} />;
  return (
    <main className="gate">
      <h1>إدارة Alarmiq</h1>
      <p>ادخل بحساب Google الخاص بالإدارة.</p>
      <button type="button" className="primary" onClick={signIn}>الدخول بحساب Google</button>
      {problem && <p role="alert">{problem}</p>}
    </main>
  );
}

function Panel({ user }: { user: User }) {
  const [tab, setTab] = useState<Tab>("messages");
  const [unread, setUnread] = useState(0);
  const [refused, setRefused] = useState(false);
  const [control, setControl] = useState<AppControl | null>(null);
  const [failed, setFailed] = useState(false);

  // The address keeps the tab, so a refresh or a bookmark lands on it.
  useEffect(() => {
    const read = () => {
      const name = location.hash.slice(1);
      if (name in tabs) setTab(name as Tab);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const load = useCallback(() => {
    setFailed(false);
    api<AppControl>(user, "app/").then(setControl, () => setFailed(true));
  }, [user]);
  useEffect(load, [load]);

  useEffect(() => {
    document.title = `${unread ? `(${unread}) ` : ""}${tabs[tab].label} | Alarmiq`;
  }, [unread, tab]);

  const onRefused = useCallback(() => setRefused(true), []);
  if (refused) {
    return (
      <main className="gate">
        <h1>الحساب ده مش مسموح له</h1>
        <p>إنت داخل بـ <bdi>{user.email}</bdi>. ادخل بحساب إدارة Alarmiq.</p>
        <button type="button" className="primary" onClick={() => signOut(auth())}>الدخول بحساب تاني</button>
      </main>
    );
  }

  const waiting = failed ? (
    <div className="card notice" role="alert">
      <p>تعذّر تحميل إعدادات التطبيق.</p>
      <button type="button" className="secondary" onClick={load}>حاول تاني</button>
    </div>
  ) : (
    <p className="notice">جارٍ التحميل…</p>
  );

  return (
    <div className="shell">
      <nav aria-label="أقسام الإدارة">
        {(Object.keys(tabs) as Tab[]).map((name) => (
          <a key={name} href={`#${name}`} aria-current={name === tab ? "page" : undefined}>
            <Icon name={name === tab ? tabs[name].iconOn : tabs[name].icon} />
            <span>{tabs[name].label}</span>
            {name === "messages" && unread > 0 && <b className="count">{unread}<span className="sr"> رسالة جديدة</span></b>}
          </a>
        ))}
        <button type="button" onClick={() => signOut(auth())}>
          <Icon name="leave" />
          <span>خروج</span>
        </button>
      </nav>
      {/* All three stay mounted: messages keep arriving, and a half-written
          banner survives a look at another tab. */}
      <section hidden={tab !== "messages"}>
        <Messages user={user} onUnread={setUnread} onRefused={onRefused} />
      </section>
      <section hidden={tab !== "banner"}>
        {control ? <BannerEditor user={user} live={control.banner} /> : waiting}
      </section>
      <section hidden={tab !== "app"}>
        {control ? <AppSettings user={user} control={control} /> : waiting}
      </section>
    </div>
  );
}
