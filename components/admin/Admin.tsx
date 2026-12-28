"use client";

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import type { AppControl } from "../../lib/app-control-types";
import { AppSettings } from "./AppSettings";
import { BannerEditor } from "./BannerEditor";
import { api, auth } from "./client";
import { Confirm } from "./Confirm";
import { Icon, type IconName } from "./icons";
import { Messages } from "./Messages";
import { PageHeader, Skeleton } from "./parts";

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

const settings = ({ updates, banner, assistant }: AppControl) => JSON.stringify([updates, banner, assistant]);

function Panel({ user }: { user: User }) {
  const [tab, setTab] = useState<Tab>("messages");
  const [openId, setOpenId] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const [refused, setRefused] = useState(false);
  const [control, setControl] = useState<AppControl | null>(null);
  const [failed, setFailed] = useState(false);
  // Goes up when someone else changed the settings, to start the forms afresh.
  const [edition, setEdition] = useState(0);
  const [dirty, setDirty] = useState<Partial<Record<Tab, boolean>>>({});
  const [leaving, setLeaving] = useState(false);
  const anyDirty = Object.values(dirty).some(Boolean);

  /** Whether the entry before the open conversation is its list. */
  const pushed = useRef(false);

  // The address holds the tab and the open conversation (#messages/<id>), so
  // refreshing keeps the place and the phone's back button closes a thread.
  useEffect(() => {
    const read = () => {
      const [name, id] = location.hash.slice(1).split("/");
      if (name !== "" && !(name in tabs)) return;
      setTab((name || "messages") as Tab);
      if (name === "messages" || name === "") {
        setOpenId(id || null);
        if (!id) pushed.current = false;
      }
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const show = useCallback((id: string) => {
    if (/^#messages\/./.test(location.hash)) return location.replace(`#messages/${id}`);
    pushed.current = true;
    location.hash = `messages/${id}`;
  }, []);
  // Tabs take each other's place in the history, so what comes before an open
  // conversation is always the list.
  const goTo = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    location.replace(event.currentTarget.href);
  };
  const close = useCallback(() => {
    if (pushed.current) history.back();
    else location.replace("#messages");
    pushed.current = false;
  }, []);

  const shown = useRef<AppControl | null>(null);
  const update = useCallback((next: AppControl) => {
    shown.current = next;
    setControl(next);
  }, []);
  const saved = useCallback((part: Partial<AppControl>) => {
    if (shown.current) update({ ...shown.current, ...part });
  }, [update]);
  const load = useCallback(async () => {
    setFailed(false);
    try {
      const next = await api<AppControl>(user, "app/");
      if (shown.current && settings(shown.current) !== settings(next)) setEdition((n) => n + 1);
      update(next);
    } catch {
      setFailed(true);
    }
  }, [user, update]);
  useEffect(() => void load(), [load]);

  // Coming back to the page picks up changes made elsewhere, unless that
  // would throw away something half-written.
  const editing = Boolean(dirty.banner || dirty.app);
  useEffect(() => {
    if (editing) return;
    const check = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [editing, load]);

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  useEffect(() => {
    document.title = `${unread ? `(${unread}) ` : ""}${tabs[tab].label} | Alarmiq`;
  }, [unread, tab]);

  const mark = useCallback((name: Tab, value: boolean) => setDirty((old) => (Boolean(old[name]) === value ? old : { ...old, [name]: value })), []);
  const markMessages = useCallback((value: boolean) => mark("messages", value), [mark]);
  const markBanner = useCallback((value: boolean) => mark("banner", value), [mark]);
  const markApp = useCallback((value: boolean) => mark("app", value), [mark]);
  const onRefused = useCallback(() => setRefused(true), []);
  const leave = () => (anyDirty ? setLeaving(true) : void signOut(auth()));

  if (refused) {
    return (
      <main className="gate">
        <h1>الحساب ده مش مسموح له</h1>
        <p>إنت داخل بـ <bdi>{user.email}</bdi>. ادخل بحساب إدارة Alarmiq.</p>
        <button type="button" className="primary" onClick={() => signOut(auth())}>الدخول بحساب تاني</button>
      </main>
    );
  }

  const waiting = (title: string) => (
    <main className="page">
      <PageHeader title={title} onLeave={leave} />
      {failed ? (
        <div className="card empty-state" role="alert">
          <p>تعذّر تحميل إعدادات التطبيق.</p>
          <button type="button" className="secondary" onClick={load}>حاول تاني</button>
        </div>
      ) : (
        <Skeleton heights={[320, 120]} />
      )}
    </main>
  );

  return (
    <div className="shell">
      <nav aria-label="أقسام الإدارة">
        {(Object.keys(tabs) as Tab[]).map((name) => (
          <a key={name} onClick={goTo} aria-current={name === tab ? "page" : undefined}
            href={name === "messages" && tab !== "messages" && openId ? `#messages/${openId}` : `#${name}`}>
            <Icon name={name === tab ? tabs[name].iconOn : tabs[name].icon} />
            <span>{tabs[name].label}</span>
            {name === "messages" && unread > 0 && <b className="count">{unread}<span className="sr"> رسالة جديدة</span></b>}
            {name !== "messages" && dirty[name] && <i className="unsaved"><span className="sr">فيه تعديل ما اتحفظش</span></i>}
          </a>
        ))}
      </nav>
      {/* All three stay mounted: messages keep arriving, and a half-written
          banner survives a look at another tab. */}
      <section hidden={tab !== "messages"}>
        <Messages user={user} openId={openId} onOpen={show} onClose={close} onUnread={setUnread} onDirty={markMessages} onRefused={onRefused} onLeave={leave} />
      </section>
      <section hidden={tab !== "banner"}>
        {control
          ? <BannerEditor key={edition} user={user} saved={control.banner} onSaved={saved} onDirty={markBanner} onLeave={leave} />
          : waiting("البانر")}
      </section>
      <section hidden={tab !== "app"}>
        {control
          ? <AppSettings key={edition} user={user} control={control} onSaved={saved} onDirty={markApp} onLeave={leave} />
          : waiting("التطبيق")}
      </section>
      {leaving && (
        <Confirm title="تخرج من غير ما تحفظ؟" action="اخرج" onYes={() => signOut(auth())} onNo={() => setLeaving(false)}>
          <p>فيه كلام كتبته أو تعديل لسه ما اتحفظش، وهيضيع.</p>
        </Confirm>
      )}
    </div>
  );
}
