"use client";

import { getApps, initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { firebaseConfig } from "../lib/firebase-config";
import { basePath } from "../lib/site";
import { MAX_TEXT, type Conversation, type Delivery, type Message } from "../lib/support-types";

const POLL_MS = 20_000;

const auth = () => getAuth(getApps()[0] ?? initializeApp(firebaseConfig));

class ApiError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

async function api<T>(user: User, path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${basePath}/api/admin/conversations/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${await user.getIdToken()}` },
  });
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}

const time = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" });
const dateTime = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const when = (at: number) =>
  (new Date(at).toDateString() === new Date().toDateString() ? time : dateTime).format(at);

const languages: Record<string, string> = { ar: "عربي", en: "إنجليزي", fr: "فرنسي" };
const phone = (c: Conversation) => (c.platform === "ios" ? "آيفون" : "أندرويد");
const about = (c: Conversation) =>
  [phone(c), languages[c.locale] ?? c.locale, c.version && `نسخة ${c.version}`].filter(Boolean).join("، ");

const deliveryText: Record<Delivery, string> = {
  sent: "اتبعت، وراح له إشعار.",
  "no-token": "اتبعت. الإشعارات مقفولة عنده، فهيشوف الرد لما يفتح شاشة الدعم.",
  failed: "الرد اتحفظ، بس الإشعار ما اتبعتش. هيشوفه لما يفتح شاشة الدعم.",
};

/** The support inbox: sign in, then read and answer conversations. */
export function Inbox() {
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
  if (user) return <Conversations key={user.uid} user={user} />;
  return (
    <main className="gate">
      <h1>رسائل الدعم</h1>
      <p>ادخل بحساب Google الخاص بإدارة Alarmiq.</p>
      <button type="button" className="primary" onClick={signIn}>الدخول بحساب Google</button>
      {problem && <p role="alert">{problem}</p>}
    </main>
  );
}

function Conversations({ user }: { user: User }) {
  const [list, setList] = useState<Conversation[] | null>(null);
  const [refused, setRefused] = useState(false);
  const [offline, setOffline] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const newest = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const { conversations } = await api<{ conversations: Conversation[] }>(user, `?since=${newest.current}`);
      newest.current = Math.max(newest.current, ...conversations.map((c) => c.updatedAt));
      setList((old) => {
        const changed = new Set(conversations.map((c) => c.id));
        return [...conversations, ...(old ?? []).filter((c) => !changed.has(c.id))].sort((a, b) => b.updatedAt - a.updatedAt);
      });
      setOffline(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) setRefused(true);
      else setOffline(true);
    }
  }, [user]);

  useEffect(() => {
    if (refused) return;
    const check = () => {
      if (!document.hidden) void refresh();
    };
    check();
    const timer = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [refresh, refused]);

  const unread = list?.filter((c) => c.unread).length ?? 0;
  useEffect(() => {
    document.title = `${unread ? `(${unread}) ` : ""}رسائل الدعم | Alarmiq`;
  }, [unread]);

  const patch = useCallback((id: string, change: Partial<Conversation>) => {
    setList((old) => old && old.map((c) => (c.id === id ? { ...c, ...change } : c)));
  }, []);
  const remove = useCallback((id: string) => {
    setList((old) => old && old.filter((c) => c.id !== id));
    setOpenId(null);
  }, []);

  if (refused) {
    return (
      <main className="gate">
        <h1>الحساب ده مش مسموح له</h1>
        <p>إنت داخل بـ <bdi>{user.email}</bdi>. ادخل بحساب إدارة Alarmiq.</p>
        <button type="button" className="primary" onClick={() => signOut(auth())}>الدخول بحساب تاني</button>
      </main>
    );
  }

  const open = list?.find((c) => c.id === openId);
  return (
    <div className={`inbox ${open ? "has-open" : ""}`}>
      <aside>
        <header>
          <h1>رسائل الدعم</h1>
          <button type="button" className="quiet" onClick={() => signOut(auth())}>خروج</button>
        </header>
        {offline && <p className="notice" role="status">تعذّر تحديث الرسائل. هنجرّب تاني تلقائيًا.</p>}
        {list === null && !offline && <p className="notice">جارٍ التحميل…</p>}
        {list?.length === 0 && <p className="notice">مفيش رسائل لسه. أي رسالة من التطبيق هتظهر هنا.</p>}
        <ul>
          {list?.map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c.id === openId} className={c.unread ? "unread" : ""} onClick={() => setOpenId(c.id)}>
                <span className="who">
                  {c.unread && <span className="dot"><span className="sr">رسالة جديدة</span></span>}
                  {phone(c)} <bdi>{c.id.slice(0, 4)}</bdi>
                  <time dateTime={new Date(c.updatedAt).toISOString()}>{when(c.updatedAt)}</time>
                </span>
                <span className="last" dir="auto">{c.lastFrom === "support" ? `إنت: ${c.lastText}` : c.lastText}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      {open ? (
        <Thread key={open.id} user={user} conversation={open} onChange={patch} onRemove={remove} onBack={() => setOpenId(null)} />
      ) : (
        <main className="empty"><p>اختار محادثة عشان تقراها وترد عليها.</p></main>
      )}
    </div>
  );
}

function Thread({ user, conversation, onChange, onRemove, onBack }: {
  user: User;
  conversation: Conversation;
  onChange: (id: string, change: Partial<Conversation>) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  const { id, updatedAt } = conversation;
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  // Kept until the reply goes through, so trying again cannot send it twice.
  const pending = useRef<{ id: string; text: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);

  // Runs again whenever the list reports something newer in this conversation.
  useEffect(() => {
    let current = true;
    api<{ messages: Message[] }>(user, `${id}/`)
      .then(({ messages }) => {
        if (!current) return;
        setMessages(messages);
        onChange(id, { unread: false });
      })
      .catch((error) => {
        if (!current) return;
        if (error instanceof ApiError && error.status === 404) onRemove(id);
        else setStatus("تعذّر تحميل المحادثة. افتحها تاني.");
      });
    return () => {
      current = false;
    };
  }, [user, id, updatedAt, onChange, onRemove]);

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would
    // try to run it as this effect's cleanup.
    end.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(event?: FormEvent) {
    event?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    if (pending.current?.text !== body) {
      pending.current = { id: crypto.randomUUID().replaceAll("-", ""), text: body };
    }
    setSending(true);
    setStatus("");
    try {
      const { message, delivery } = await api<{ message: Message; delivery: Delivery }>(user, `${id}/`, {
        method: "POST",
        body: JSON.stringify(pending.current),
      });
      pending.current = null;
      setText("");
      setMessages((old) => [...(old ?? []).filter((m) => m.id !== message.id), message]);
      onChange(id, { lastText: message.text, lastFrom: "support", unread: false, updatedAt: message.at });
      setStatus(deliveryText[delivery]);
    } catch (error) {
      setStatus(
        error instanceof ApiError && error.status === 404
          ? "المستخدم مسح المحادثة، فمش ممكن ترد عليها."
          : "الرد ما اتبعتش. الكلام لسه مكتوب، جرّب تاني.",
      );
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void send();
  }

  async function removeForGood() {
    if (!confirm("تمسح المحادثة دي نهائيًا؟ هتتمسح من عند المستخدم كمان.")) return;
    try {
      await api(user, `${id}/`, { method: "DELETE" });
      onRemove(id);
    } catch {
      setStatus("المحادثة ما اتمسحتش. جرّب تاني.");
    }
  }

  return (
    <main className="thread">
      <header>
        <button type="button" className="quiet back" onClick={onBack}>كل الرسائل</button>
        <h2>{phone(conversation)} <bdi>{id.slice(0, 4)}</bdi></h2>
        <p>{about(conversation)}</p>
        <button type="button" className="quiet danger" onClick={removeForGood}>مسح</button>
      </header>
      <div className="messages">
        {messages === null && !status && <p className="notice">جارٍ التحميل…</p>}
        <ol>
          {messages?.map((m) => (
            <li key={m.id} className={m.from}>
              <p dir="auto"><span className="sr">{m.from === "support" ? "إنت: " : "المستخدم: "}</span>{m.text}</p>
              <time dateTime={new Date(m.at).toISOString()}>{when(m.at)}</time>
            </li>
          ))}
        </ol>
        <div ref={end} />
      </div>
      <form onSubmit={send}>
        <label className="sr" htmlFor="reply">ردك</label>
        <textarea id="reply" dir="auto" rows={3} maxLength={MAX_TEXT} placeholder="اكتب ردك" value={text}
          onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
        <button type="submit" className="primary" disabled={sending || !text.trim()}>{sending ? "جارٍ الإرسال…" : "إرسال الرد"}</button>
        <p role="status">{status}</p>
      </form>
    </main>
  );
}
