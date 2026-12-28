"use client";

import type { User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_TEXT, type Conversation, type Delivery, type Message } from "../../lib/support-types";
import { ApiError, api } from "./client";
import { Confirm } from "./Confirm";
import { Icon } from "./icons";

const POLL_MS = 20_000;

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

function newMessages(count: number): string {
  if (count === 0) return "مفيش رسائل جديدة";
  if (count === 1) return "رسالة جديدة واحدة";
  if (count === 2) return "رسالتين جداد";
  return count <= 10 ? `${count} رسائل جديدة` : `${count} رسالة جديدة`;
}

/** Support messages: the list, and the open conversation beside it. */
export function Messages({ user, onUnread, onRefused }: {
  user: User;
  onUnread: (count: number) => void;
  onRefused: () => void;
}) {
  const [list, setList] = useState<Conversation[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const newest = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const { conversations } = await api<{ conversations: Conversation[] }>(user, `conversations/?since=${newest.current}`);
      newest.current = Math.max(newest.current, ...conversations.map((c) => c.updatedAt));
      setList((old) => {
        const changed = new Set(conversations.map((c) => c.id));
        return [...conversations, ...(old ?? []).filter((c) => !changed.has(c.id))].sort((a, b) => b.updatedAt - a.updatedAt);
      });
      setOffline(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) onRefused();
      else setOffline(true);
    }
  }, [user, onRefused]);

  useEffect(() => {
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
  }, [refresh]);

  const unread = list?.filter((c) => c.unread).length ?? 0;
  useEffect(() => onUnread(unread), [unread, onUnread]);

  const patch = useCallback((id: string, change: Partial<Conversation>) => {
    setList((old) => old && old.map((c) => (c.id === id ? { ...c, ...change } : c)));
  }, []);
  const remove = useCallback((id: string) => {
    setList((old) => old && old.filter((c) => c.id !== id));
    setOpenId(null);
  }, []);

  const open = list?.find((c) => c.id === openId);
  return (
    <div className={`inbox ${open ? "has-open" : ""}`}>
      <aside>
        <header>
          <h1>الرسائل</h1>
          {list && <p>{newMessages(unread)}</p>}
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
  const [asking, setAsking] = useState(false);
  // Kept until the reply goes through, so trying again cannot send it twice.
  const pending = useRef<{ id: string; text: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);

  // Runs again whenever the list reports something newer in this conversation.
  useEffect(() => {
    let current = true;
    api<{ messages: Message[] }>(user, `conversations/${id}/`)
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
      const { message, delivery } = await api<{ message: Message; delivery: Delivery }>(user, `conversations/${id}/`, {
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
    setAsking(false);
    try {
      await api(user, `conversations/${id}/`, { method: "DELETE" });
      onRemove(id);
    } catch {
      setStatus("المحادثة ما اتمسحتش. جرّب تاني.");
    }
  }

  return (
    <main className="thread">
      <header>
        <button type="button" className="round back" aria-label="كل الرسائل" onClick={onBack}><Icon name="back" /></button>
        <div>
          <h2>{phone(conversation)} <bdi>{id.slice(0, 4)}</bdi></h2>
          <p>{about(conversation)}</p>
        </div>
        <button type="button" className="round danger" aria-label="مسح المحادثة" onClick={() => setAsking(true)}><Icon name="trash" /></button>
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
      {asking && (
        <Confirm title="تمسح المحادثة دي؟" action="امسحها نهائيًا" onYes={removeForGood} onNo={() => setAsking(false)}>
          <p>هتتمسح من هنا ومن عند المستخدم كمان، ومش هترجع.</p>
        </Confirm>
      )}
    </main>
  );
}
