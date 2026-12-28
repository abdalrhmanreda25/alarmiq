"use client";

import type { User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_TEXT, type Conversation, type Delivery, type Message } from "../../lib/support-types";
import { ApiError, api } from "./client";
import { Confirm } from "./Confirm";
import { Icon } from "./icons";
import { PageHeader, Skeleton, Status, failed, type Note } from "./parts";

const POLL_MS = 20_000;

const time = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" });
const dateTime = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const when = (at: number) =>
  (new Date(at).toDateString() === new Date().toDateString() ? time : dateTime).format(at);

const dayName = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });
function dayOf(at: number): string {
  const day = new Date(at).toDateString();
  if (day === new Date().toDateString()) return "النهارده";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return day === yesterday.toDateString() ? "امبارح" : dayName.format(at);
}

const languages: Record<string, string> = { ar: "عربي", en: "إنجليزي", fr: "فرنسي" };
const phone = (c: Conversation) => (c.platform === "ios" ? "آيفون" : "أندرويد");
const about = (c: Conversation) =>
  [phone(c), languages[c.locale] ?? c.locale, c.version && `نسخة ${c.version}`].filter(Boolean).join("، ");

const deliveryText: Record<Delivery, string> = {
  sent: "اتبعت، وراح له إشعار.",
  "no-token": "اتبعت. الإشعارات مقفولة عنده، فهيشوف الرد لما يفتح شاشة الدعم.",
  failed: "الرد اتحفظ، بس الإشعار ما اتبعتش. هيشوفه لما يفتح شاشة الدعم.",
};

type Pending = Record<string, { id: string; text: string }>;

function newMessages(count: number): string {
  if (count === 0) return "مفيش رسائل جديدة";
  if (count === 1) return "رسالة جديدة واحدة";
  if (count === 2) return "رسالتين جداد";
  return count <= 10 ? `${count} رسائل جديدة` : `${count} رسالة جديدة`;
}

/** Support messages: the list, and the open conversation beside it. */
export function Messages({ user, openId, onOpen, onClose, onUnread, onDirty, onRefused, onLeave }: {
  user: User;
  openId: string | null;
  onOpen: (id: string) => void;
  onClose: () => void;
  onUnread: (count: number) => void;
  onDirty: (dirty: boolean) => void;
  onRefused: () => void;
  onLeave: () => void;
}) {
  const [list, setList] = useState<Conversation[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [waitingOnly, setWaitingOnly] = useState(false);
  // Unsent replies by conversation, so looking at another one loses nothing.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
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
    setDrafts(({ [id]: _, ...rest }) => rest);
    onClose();
  }, [onClose]);
  // Kept until a reply goes through, so trying again cannot send it twice.
  const pending = useRef<Pending>({});
  const draft = useCallback((id: string, text: string) => setDrafts((old) => ({ ...old, [id]: text })), []);
  const writing = Object.values(drafts).some((text) => text.trim());
  useEffect(() => onDirty(writing), [writing, onDirty]);

  // Closing a conversation returns to its place in the list.
  const lastOpen = useRef<string | null>(null);
  useEffect(() => {
    if (!openId && lastOpen.current) document.getElementById(`c-${lastOpen.current}`)?.focus();
    lastOpen.current = openId;
  }, [openId]);

  const open = list?.find((c) => c.id === openId);
  const waiting = list?.filter((c) => c.lastFrom === "user") ?? [];
  // The open one stays put even once it has been answered.
  const visible = waitingOnly ? list?.filter((c) => c.lastFrom === "user" || c.id === openId) : list;
  return (
    <div className={`inbox ${open ? "has-open" : ""}`}>
      <aside>
        <PageHeader title="الرسائل" onLeave={onLeave}>{list && newMessages(unread)}</PageHeader>
        {offline && <p className="notice" role="status">تعذّر تحديث الرسائل. هنجرّب تاني تلقائيًا.</p>}
        {list === null && !offline && <Skeleton heights={[88, 88, 88]} />}
        {list?.length === 0 && (
          <div className="empty-state">
            <Icon name="messages" />
            <p>مفيش رسائل لسه. أي رسالة من شاشة الدعم في التطبيق هتظهر هنا.</p>
          </div>
        )}
        {list && list.length > 0 && (
          <fieldset className="segments" aria-label="اعرض">
            {[false, true].map((only) => (
              <label key={String(only)}>
                <input type="radio" name="filter" checked={only === waitingOnly} onChange={() => setWaitingOnly(only)} />
                <span>{only ? `مستنية رد (${waiting.length})` : "الكل"}</span>
              </label>
            ))}
          </fieldset>
        )}
        {waitingOnly && visible?.length === 0 && (
          <div className="empty-state"><Icon name="success" /><p>رديت على كل الرسائل.</p></div>
        )}
        <ul>
          {visible?.map((c) => (
            <li key={c.id}>
              <button type="button" id={`c-${c.id}`} aria-current={c.id === openId} className={c.unread ? "unread" : ""} onClick={() => onOpen(c.id)}>
                <span className="tile"><Icon name={c.platform === "ios" ? "ios" : "android"} /></span>
                <span className="who">
                  {c.unread && <span className="dot"><span className="sr">رسالة جديدة</span></span>}
                  {phone(c)} <bdi>{c.id.slice(0, 4)}</bdi>
                  <time dateTime={new Date(c.updatedAt).toISOString()}>{when(c.updatedAt)}</time>
                </span>
                {drafts[c.id]?.trim() && c.id !== openId
                  ? <span className="last"><b>ما اتبعتش:</b> {drafts[c.id]}</span>
                  : <span className="last" dir="auto">{c.lastFrom === "support" ? `إنت: ${c.lastText}` : c.lastText}</span>}
              </button>
            </li>
          ))}
        </ul>
      </aside>
      {open ? (
        <Thread key={open.id} user={user} conversation={open} pending={pending.current} text={drafts[open.id] ?? ""} onText={draft} onChange={patch} onRemove={remove} onBack={onClose} />
      ) : (
        <main className="empty"><Icon name="messages" /><p>اختار محادثة عشان تقراها وترد عليها.</p></main>
      )}
    </div>
  );
}

function Thread({ user, conversation, pending, text, onText, onChange, onRemove, onBack }: {
  user: User;
  conversation: Conversation;
  pending: Pending;
  text: string;
  onText: (id: string, text: string) => void;
  onChange: (id: string, change: Partial<Conversation>) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  const { id, updatedAt } = conversation;
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [unreachable, setUnreachable] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Note>(null);
  const [asking, setAsking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  // Runs again whenever the list reports something newer in this conversation.
  useEffect(() => {
    let current = true;
    api<{ messages: Message[] }>(user, `conversations/${id}/`)
      .then(({ messages }) => {
        if (!current) return;
        setMessages(messages);
        setUnreachable(false);
        onChange(id, { unread: false });
      })
      .catch((error) => {
        if (!current) return;
        if (error instanceof ApiError && error.status === 404) onRemove(id);
        else setUnreachable(true);
      });
    return () => {
      current = false;
    };
  }, [user, id, updatedAt, attempt, onChange, onRemove]);

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, and React would
    // try to run it as this effect's cleanup.
    end.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(event?: FormEvent) {
    event?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    if (pending[id]?.text !== body) {
      pending[id] = { id: crypto.randomUUID().replaceAll("-", ""), text: body };
    }
    setSending(true);
    setStatus(null);
    try {
      const { message, delivery } = await api<{ message: Message; delivery: Delivery }>(user, `conversations/${id}/`, {
        method: "POST",
        body: JSON.stringify(pending[id]),
      });
      delete pending[id];
      onText(id, "");
      setMessages((old) => [...(old ?? []).filter((m) => m.id !== message.id), message]);
      onChange(id, { lastText: message.text, lastFrom: "support", unread: false, updatedAt: message.at });
      setStatus({ ok: delivery !== "failed", text: deliveryText[delivery] });
    } catch (error) {
      setStatus(failed(
        error instanceof ApiError && error.status === 404
          ? "المستخدم مسح المحادثة، فمش ممكن ترد عليها."
          : "الرد ما اتبعتش. الكلام لسه مكتوب، جرّب تاني.",
      ));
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
      setStatus(failed("المحادثة ما اتمسحتش. جرّب تاني."));
    }
  }

  return (
    <main className="thread">
      <header>
        <button type="button" className="round back" aria-label="كل الرسائل" onClick={onBack}><Icon name="back" /></button>
        <div>
          <h2 ref={heading} tabIndex={-1}>{phone(conversation)} <bdi>{id.slice(0, 4)}</bdi></h2>
          <p>{about(conversation)}</p>
        </div>
        <button type="button" className="round danger" aria-label="مسح المحادثة" onClick={() => setAsking(true)}><Icon name="trash" /></button>
      </header>
      <div className="messages">
        {messages === null && !unreachable && <Skeleton heights={[56, 56]} />}
        {unreachable && (
          <div className="empty-state" role="alert">
            <p>تعذّر تحميل المحادثة.</p>
            <button type="button" className="secondary" onClick={() => setAttempt((n) => n + 1)}>حاول تاني</button>
          </div>
        )}
        <ol>
          {messages?.map((m, i) => (
            <li key={m.id} className={m.from}>
              {dayOf(m.at) !== (i > 0 ? dayOf(messages[i - 1].at) : "") && <span className="day">{dayOf(m.at)}</span>}
              <p dir="auto"><span className="sr">{m.from === "support" ? "إنت: " : "المستخدم: "}</span>{m.text}</p>
              <time dateTime={new Date(m.at).toISOString()}>{time.format(m.at)}</time>
            </li>
          ))}
        </ol>
        <div ref={end} />
      </div>
      <form onSubmit={send}>
        <label className="sr" htmlFor="reply">ردك</label>
        <textarea id="reply" dir="auto" rows={2} maxLength={MAX_TEXT} placeholder="اكتب ردك" value={text}
          onChange={(e) => onText(id, e.target.value)} onKeyDown={onKeyDown} />
        <button type="submit" className="primary" disabled={sending || !text.trim()}>{sending ? "جارٍ الإرسال…" : "إرسال الرد"}</button>
        <Status note={status} />
      </form>
      {asking && (
        <Confirm title="تمسح المحادثة دي؟" action="امسحها نهائيًا" onYes={removeForGood} onNo={() => setAsking(false)}>
          <p>هتتمسح من هنا ومن عند المستخدم كمان، ومش هترجع.</p>
        </Confirm>
      )}
    </main>
  );
}
