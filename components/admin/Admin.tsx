"use client";

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import logo from "../../app/icon.png";
import type { AppControl } from "../../lib/app-control-types";
import { basePath } from "../../lib/site";
import type { SavedReply } from "../../lib/support-types";
import { BannerEditor } from "./BannerEditor";
import { api, auth } from "./client";
import { Features } from "./Features";
import { History } from "./History";
import { Icon, type IconName } from "./icons";
import { Messages } from "./Messages";
import { Overview } from "./Overview";
import { Confirm, LoadError, Skeleton } from "./parts";
import { Push } from "./Push";
import { Replies } from "./Replies";
import { Settings, applyTheme, savedTheme, type Theme } from "./Settings";
import { Suhoor } from "./Suhoor";
import { Updates } from "./Updates";
import { needsReply, useConversations } from "./useConversations";

const pages = {
  overview: { label: "الرئيسية", icon: "overview", about: "ملخص التطبيق والدعم" },
  messages: { label: "الرسائل", icon: "messages", about: "رسائل المستخدمين من شاشة الدعم في التطبيق" },
  replies: { label: "ردود جاهزة", icon: "replies", about: "ردود محفوظة تستخدمها وإنت بترد على الرسائل" },
  push: { label: "الإشعارات", icon: "push", about: "إشعار يوصل لكل المستخدمين" },
  banner: { label: "البانر", icon: "banner", about: "إعلان يظهر في أول شاشة المنبهات" },
  suhoor: { label: "منبه السحور", icon: "moon", about: "إمتى يظهر في التطبيق، وأول يوم رمضان" },
  features: { label: "المميزات", icon: "features", about: "افتح أو اقفل أي جزء من التطبيق" },
  updates: { label: "التحديثات", icon: "updates", about: "التغيير بيوصل للموبايل لما التطبيق يتفتح، وممكن ياخد لحد ساعة" },
  history: { label: "سجل التغييرات", icon: "history", about: "كل تغيير اتنشر في إعدادات التطبيق" },
  settings: { label: "الإعدادات", icon: "settings", about: "شكل اللوحة، والحساب" },
} satisfies Record<string, { label: string; icon: IconName; about: string }>;
type Page = keyof typeof pages;

const menu: { label?: string; pages: Page[] }[] = [
  { pages: ["overview"] },
  { label: "الدعم", pages: ["messages", "replies"] },
  { label: "التطبيق", pages: ["push", "banner", "features", "suhoor", "updates"] },
  { label: "النظام", pages: ["history", "settings"] },
];

/** The control panel. Everything it shows comes from /api/admin after sign-in. */
export function Admin() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [problem, setProblem] = useState("");

  useEffect(() => applyTheme(savedTheme()), []);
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
      <div className="card">
        <Image src={logo} alt="" width={56} height={56} />
        <h1>إدارة Alarmiq</h1>
        <p>ادخل بحساب Google الخاص بالإدارة.</p>
        <button type="button" className="button primary" onClick={signIn}>الدخول بحساب Google</button>
        {problem && <p role="alert" className="field-error">{problem}</p>}
      </div>
    </main>
  );
}

const settingsOf = ({ updates, banner, assistant, features, suhoor }: AppControl) => JSON.stringify([updates, banner, assistant, features, suhoor]);

function Panel({ user }: { user: User }) {
  const [page, setPage] = useState<Page>("overview");
  const [seen, setSeen] = useState<ReadonlySet<Page>>(new Set(["overview"]));
  const [openId, setOpenId] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const [control, setControl] = useState<AppControl | null>(null);
  const [failed, setFailed] = useState(false);
  const [replies, setReplies] = useState<SavedReply[] | null>(null);
  // Goes up when the settings changed somewhere else, to start the forms afresh.
  const [edition, setEdition] = useState(0);
  const [dirty, setDirty] = useState<Partial<Record<Page, boolean>>>({});
  const [leaving, setLeaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(savedTheme);
  const [refreshing, setRefreshing] = useState(false);
  const [visit, setVisit] = useState(0);
  const anyDirty = Object.values(dirty).some(Boolean);

  const onRefused = useCallback(() => setRefused(true), []);
  const conversations = useConversations(user, onRefused);
  const waiting = conversations.list?.filter(needsReply).length ?? 0;

  /** Whether the entry before the open conversation is its list. */
  const pushed = useRef(false);

  // The address holds the page and the open conversation (#messages/<id>), so
  // refreshing keeps the place and the back button closes a conversation.
  useEffect(() => {
    const read = () => {
      const [name, id] = location.hash.slice(1).split("/");
      const next = name in pages ? (name as Page) : "overview";
      setPage(next);
      setSeen((old) => (old.has(next) ? old : new Set([...old, next])));
      setMenuOpen(false);
      if (next === "messages") {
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
    pushed.current = location.hash === "#messages";
    location.hash = `messages/${id}`;
  }, []);
  // Pages take each other's place in the history, so what comes before an open
  // conversation is always the list.
  const goTo = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    setMenuOpen(false);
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
      if (shown.current && settingsOf(shown.current) !== settingsOf(next)) setEdition((n) => n + 1);
      update(next);
    } catch {
      setFailed(true);
    }
  }, [user, update]);
  const loadReplies = useCallback(
    () => api<{ items: SavedReply[] }>(user, "replies/").then(({ items }) => setReplies(items), () => {}),
    [user],
  );
  useEffect(() => {
    void load();
    void loadReplies();
  }, [load, loadReplies]);

  // Coming back to the page picks up changes made elsewhere, unless that
  // would throw away something half-written.
  const editing = Boolean(dirty.banner || dirty.updates || dirty.suhoor);
  useEffect(() => {
    if (editing) return;
    const check = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [editing, load]);

  async function refresh() {
    setRefreshing(true);
    await Promise.all([conversations.refresh(), loadReplies(), !editing && load()]);
    setVisit((n) => n + 1);
    setRefreshing(false);
  }

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  useEffect(() => {
    document.title = `${waiting ? `(${waiting}) ` : ""}${pages[page].label} | إدارة Alarmiq`;
  }, [waiting, page]);

  const mark = useCallback((name: Page, value: boolean) => setDirty((old) => (Boolean(old[name]) === value ? old : { ...old, [name]: value })), []);
  const markMessages = useCallback((value: boolean) => mark("messages", value), [mark]);
  const markPush = useCallback((value: boolean) => mark("push", value), [mark]);
  const markBanner = useCallback((value: boolean) => mark("banner", value), [mark]);
  const markSuhoor = useCallback((value: boolean) => mark("suhoor", value), [mark]);
  const markUpdates = useCallback((value: boolean) => mark("updates", value), [mark]);
  const leave = () => (anyDirty ? setLeaving(true) : void signOut(auth()));
  const pickTheme = (next: Theme) => {
    applyTheme(next);
    setTheme(next);
  };

  if (refused) {
    return (
      <main className="gate">
        <div className="card">
          <h1>الحساب ده مش مسموح له</h1>
          <p>إنت داخل بـ <bdi>{user.email}</bdi>. ادخل بحساب إدارة Alarmiq.</p>
          <button type="button" className="button primary" onClick={() => signOut(auth())}>الدخول بحساب تاني</button>
        </div>
      </main>
    );
  }

  const needsControl = (content: (control: AppControl) => React.ReactNode) =>
    control ? content(control)
      : failed ? <div className="card"><LoadError onRetry={load}>تعذّر تحميل إعدادات التطبيق.</LoadError></div>
      : <Skeleton heights={[260, 160]} />;

  const content: Record<Page, () => React.ReactNode> = {
    overview: () => <Overview user={user} control={control} failed={failed} onRetry={load} list={conversations.list} visit={visit} />,
    messages: () => (
      <Messages user={user} conversations={conversations} replies={replies ?? []} openId={openId} onOpen={show} onClose={close} onDirty={markMessages} />
    ),
    replies: () => <Replies user={user} items={replies} onRetry={loadReplies} onSaved={setReplies} />,
    push: () => <Push user={user} visit={visit} onDirty={markPush} />,
    banner: () => needsControl((c) => <BannerEditor key={edition} user={user} saved={c.banner} onSaved={saved} onDirty={markBanner} />),
    features: () => needsControl((c) => <Features user={user} control={c} onSaved={saved} />),
    suhoor: () => needsControl((c) => <Suhoor key={edition} user={user} live={c.suhoor} onSaved={saved} onDirty={markSuhoor} />),
    updates: () => needsControl((c) => <Updates key={edition} user={user} control={c} onSaved={saved} onDirty={markUpdates} />),
    history: () => <History user={user} control={control} active={page === "history"} visit={visit} onRestored={load} />,
    settings: () => <Settings user={user} theme={theme} onTheme={pickTheme} onLeave={leave} />,
  };

  return (
    <div className={`shell ${menuOpen ? "menu-open" : ""}`} onKeyDown={(event) => event.key === "Escape" && setMenuOpen(false)}>
      <aside className="sidebar" id="menu">
        <div className="brand">
          <Image src={logo} alt="" width={36} height={36} />
          <p><b>Alarmiq</b><span>لوحة الإدارة</span></p>
        </div>
        <nav aria-label="أقسام الإدارة">
          {menu.map((group, i) => (
            <div key={i} role="group" aria-label={group.label}>
              {group.label && <p>{group.label}</p>}
              {group.pages.map((name) => (
                <a key={name} onClick={goTo} aria-current={name === page ? "page" : undefined}
                  href={name === "messages" && page !== "messages" && openId ? `#messages/${openId}` : `#${name}`}>
                  <Icon name={pages[name].icon} />
                  <span>{pages[name].label}</span>
                  {name === "messages" && waiting > 0 && <b className="count">{waiting}<span className="sr"> مستنية رد</span></b>}
                  {name !== "messages" && dirty[name] && <i className="unsaved" title="فيه تعديل ما اتحفظش"><span className="sr">فيه تعديل ما اتحفظش</span></i>}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="account">
          <p><bdi>{user.email}</bdi></p>
          <button type="button" className="icon-button" aria-label="تسجيل الخروج" title="تسجيل الخروج" onClick={leave}><Icon name="leave" /></button>
        </div>
      </aside>
      <div className="scrim" onClick={() => setMenuOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-button menu-button" aria-label="القايمة" aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen((open) => !open)}><Icon name="menu" /></button>
          <div>
            <h1>{pages[page].label}</h1>
            <p>{pages[page].about}</p>
          </div>
          <button type="button" className={`icon-button ${refreshing ? "turning" : ""}`} aria-label="تحديث البيانات" title="تحديث البيانات" disabled={refreshing} onClick={refresh}><Icon name="refresh" /></button>
          <a className="icon-button" href={`${basePath}/ar/`} target="_blank" rel="noreferrer" aria-label="افتح الموقع" title="افتح الموقع"><Icon name="external" /></a>
        </header>
        {conversations.offline && <p className="offline" role="status"><Icon name="warning" />الاتصال مقطوع. بنجرّب تاني تلقائيًا.</p>}
        {/* Pages stay mounted once opened, so half-written work survives a
            look at another one. */}
        {(Object.keys(pages) as Page[]).map((name) => seen.has(name) && (
          <main key={name} className={`page page-${name}`} hidden={name !== page}>{content[name]()}</main>
        ))}
      </div>

      {leaving && (
        <Confirm title="تخرج من غير ما تحفظ؟" action="اخرج" onYes={() => signOut(auth())} onNo={() => setLeaving(false)}>
          <p>فيه كلام كتبته أو تعديل لسه ما اتحفظش، وهيضيع.</p>
        </Confirm>
      )}
    </div>
  );
}
