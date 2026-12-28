"use client";

import type { User } from "firebase/auth";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_TEXT, type Conversation, type Delivery, type Message, type SavedReply } from "../../lib/support-types";
import { ApiError, api } from "./client";
import { dayOf, formatTime, languageNames, newId, platformNames, when } from "./format";
import { Icon } from "./icons";
import { Badge, Confirm, Empty, LoadError, Skeleton, Status, Tabs, failed, type Note, type Tone } from "./parts";
import { stateOf, type ConversationState, type useConversations } from "./useConversations";

const platformOf = (c: Conversation) => (c.platform === "ios" ? "ios" : "android");
const nameOf = (c: Conversation) => <>{platformNames[platformOf(c)]} <bdi>{c.id.slice(0, 4)}</bdi></>;

const states: Record<ConversationState, { label: string; tone: Tone }> = {
  new: { label: "جديدة", tone: "bad" },
  waiting: { label: "مستنية رد", tone: "warn" },
  answered: { label: "اترد عليها", tone: "good" },
  closed: { label: "مقفولة", tone: "plain" },
};
export const StateBadge = ({ conversation }: { conversation: Conversation }) => {
  const { label, tone } = states[stateOf(conversation)];
  return <Badge tone={tone}>{label}</Badge>;
};

const deliveryText: Record<Delivery, string> = {
  sent: "اتبعت، وراح له إشعار.",
  "no-token": "اتبعت. الإشعارات مقفولة عنده، فهيشوف الرد لما يفتح شاشة الدعم.",
  failed: "الرد اتحفظ، بس الإشعار ما اتبعتش. هيشوفه لما يفتح شاشة الدعم.",
};

type Filter = "all" | "open" | "answered" | "closed";
const matches: Record<Filter, (state: ConversationState) => boolean> = {
  all: () => true,
  open: (state) => state === "new" || state === "waiting",
  answered: (state) => state === "answered",
  closed: (state) => state === "closed",
};
const filterNames: Record<Filter, string> = { all: "الكل", open: "مستنية رد", answered: "اترد عليها", closed: "مقفولة" };

type Pending = Record<string, { id: string; text: string }>;

/** Support messages: the table, and the open conversation beside it. */
export function Messages({ user, conversations, replies, openId, onOpen, onClose, onDirty }: {
  user: User;
  conversations: ReturnType<typeof useConversations>;
  replies: SavedReply[];
  openId: string | null;
  onOpen: (id: string) => void;
  onClose: () => void;
  onDirty: (dirty: boolean) => void;
}) {
  const { list, patch, remove } = conversations;
  const [filter, setFilter] = useState<Filter>("all");
  const [platform, setPlatform] = useState("all");
  const [search, setSearch] = useState("");
  // Unsent replies by conversation, so looking at another one loses nothing.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  // Kept until a reply goes through, so trying again cannot send it twice.
  const pending = useRef<Pending>({});

  const draft = useCallback((id: string, text: string) => setDrafts((old) => ({ ...old, [id]: text })), []);
  const removed = useCallback((id: string) => {
    remove(id);
    setDrafts(({ [id]: _, ...rest }) => rest);
    onClose();
  }, [remove, onClose]);
  const writing = Object.values(drafts).some((text) => text.trim());
  useEffect(() => onDirty(writing), [writing, onDirty]);

  // Closing a conversation returns to its place in the table.
  const lastOpen = useRef<string | null>(null);
  useEffect(() => {
    if (!openId && lastOpen.current) document.getElementById(`c-${lastOpen.current}`)?.focus();
    lastOpen.current = openId;
  }, [openId]);

  const open = list?.find((c) => c.id === openId);
  const words = search.trim().toLowerCase();
  const visible = list?.filter((c) =>
    // The open one stays put even once answering it changed its state.
    c.id === openId || (matches[filter](stateOf(c)) && (platform === "all" || platformOf(c) === platform)
      && (!words || `${c.lastText} ${c.id.slice(0, 4)} ${c.version}`.toLowerCase().includes(words))));

  return (
    <div className={`inbox ${open ? "has-open" : ""}`}>
      <section className="card list">
        <div className="toolbar">
          <Tabs<Filter> label="الحالة" name="state" value={filter} onChange={setFilter}
            options={(Object.keys(filterNames) as Filter[]).map((value) => ({
              value,
              label: <>{filterNames[value]}{list && <small>{list.filter((c) => matches[value](stateOf(c))).length}</small>}</>,
            }))} />
          <div className="search">
            <Icon name="search" />
            <input type="search" aria-label="دوّر في الرسائل" placeholder="دوّر في آخر رسالة" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <select aria-label="المنصة" value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option value="all">كل المنصات</option>
            <option value="android">أندرويد</option>
            <option value="ios">آيفون</option>
          </select>
        </div>
        {!list ? <Skeleton heights={[56, 56, 56, 56]} />
          : !list.length ? <Empty icon="messages"><p>مفيش رسائل لسه. أي رسالة من شاشة الدعم في التطبيق هتظهر هنا.</p></Empty>
          : !visible?.length ? <Empty icon="search"><p>مفيش محادثات بالمواصفات دي.</p></Empty>
          : (
            <table className="conversations">
              <thead><tr><th>المستخدم</th><th>آخر رسالة</th><th>الحالة</th><th className="extra">اللغة</th><th className="extra">النسخة</th><th>آخر نشاط</th></tr></thead>
              <tbody>
                {visible.map((c) => (
                  <tr key={c.id} className={`${c.unread ? "unread" : ""} ${c.id === openId ? "current" : ""}`} onClick={() => onOpen(c.id)}>
                    <td><button type="button" id={`c-${c.id}`} className="with-icon" aria-current={c.id === openId}><Icon name={platformOf(c)} /><span>{nameOf(c)}</span></button></td>
                    <td className="last">
                      {drafts[c.id]?.trim() && c.id !== openId
                        ? <span><b>ما اتبعتش:</b> {drafts[c.id]}</span>
                        : <span dir="auto">{c.lastFrom === "support" ? `إنت: ${c.lastText}` : c.lastText}</span>}
                    </td>
                    <td><StateBadge conversation={c} /></td>
                    <td className="extra">{languageNames[c.locale] ?? c.locale}</td>
                    <td className="extra"><bdi>{c.version}</bdi></td>
                    <td className="at"><time dateTime={new Date(c.updatedAt).toISOString()}>{when(c.updatedAt)}</time></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </section>
      {open && (
        <Thread key={open.id} user={user} conversation={open} replies={replies} pending={pending.current} text={drafts[open.id] ?? ""}
          onText={draft} onChange={patch} onRemove={removed} onBack={onClose} />
      )}
    </div>
  );
}

function Thread({ user, conversation, replies, pending, text, onText, onChange, onRemove, onBack }: {
  user: User;
  conversation: Conversation;
  replies: SavedReply[];
  pending: Pending;
  text: string;
  onText: (id: string, text: string) => void;
  onChange: (id: string, change: Partial<Conversation>) => void;
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  const { id, updatedAt, closed } = conversation;
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [unreachable, setUnreachable] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Note>(null);
  const [asking, setAsking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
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
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function send(event?: FormEvent) {
    event?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    if (pending[id]?.text !== body) pending[id] = { id: newId(), text: body };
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

  function insert(replyId: string) {
    const reply = replies.find((r) => r.id === replyId);
    if (!reply) return;
    onText(id, [text.trimEnd(), reply.text].filter(Boolean).join("\n").slice(0, MAX_TEXT));
    box.current?.focus();
  }

  async function toggleClosed() {
    onChange(id, { closed: !closed });
    try {
      await api(user, `conversations/${id}/`, { method: "PATCH", body: JSON.stringify({ closed: !closed }) });
    } catch {
      onChange(id, { closed });
      setStatus(failed("حالة المحادثة ما اتغيرتش. جرّب تاني."));
    }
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
    <section className="card thread" aria-label="المحادثة">
      <header>
        <button type="button" className="icon-button" aria-label="اقفل المحادثة" title="رجوع للرسائل" onClick={onBack}><Icon name="back" /></button>
        <div>
          <h2 ref={heading} tabIndex={-1}>{nameOf(conversation)}</h2>
          <p>{[languageNames[conversation.locale] ?? conversation.locale, conversation.version && `نسخة ${conversation.version}`].filter(Boolean).join("، ")}</p>
        </div>
        <button type="button" className="button close-thread" onClick={toggleClosed}>{closed ? "افتحها تاني" : "خلصت"}</button>
        <button type="button" className="icon-button red" aria-label="مسح المحادثة" title="مسح المحادثة" onClick={() => setAsking(true)}><Icon name="trash" /></button>
      </header>
      <div className="messages">
        {messages === null && !unreachable && <Skeleton heights={[48, 48]} />}
        {unreachable && <LoadError onRetry={() => setAttempt((n) => n + 1)}>تعذّر تحميل المحادثة.</LoadError>}
        <ol>
          {messages?.map((m, i) => (
            <li key={m.id} className={m.from}>
              {dayOf(m.at) !== (i > 0 ? dayOf(messages[i - 1].at) : "") && <span className="day">{dayOf(m.at)}</span>}
              <p dir="auto"><span className="sr">{m.from === "support" ? "إنت: " : "المستخدم: "}</span>{m.text}</p>
              <time dateTime={new Date(m.at).toISOString()}>{formatTime(m.at)}</time>
            </li>
          ))}
        </ol>
        <div ref={end} />
      </div>
      <form onSubmit={send}>
        <label className="sr" htmlFor="reply">ردك</label>
        <textarea ref={box} id="reply" dir="auto" rows={3} maxLength={MAX_TEXT} placeholder="اكتب ردك" value={text}
          onChange={(e) => onText(id, e.target.value)} onKeyDown={onKeyDown} />
        <div className="actions">
          <button type="submit" className="button primary" disabled={sending || !text.trim()}>{sending ? "جارٍ الإرسال…" : "إرسال الرد"}</button>
          {replies.length > 0 && (
            <select aria-label="حط رد جاهز" value="" onChange={(event) => insert(event.target.value)}>
              <option value="">رد جاهز…</option>
              {replies.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
          )}
        </div>
        <Status note={status} />
      </form>
      {asking && (
        <Confirm title="تمسح المحادثة دي؟" action="امسحها نهائيًا" onYes={removeForGood} onNo={() => setAsking(false)}>
          <p>هتتمسح من هنا ومن عند المستخدم كمان، ومش هترجع. لو خلصت منها بس، دوس "خلصت".</p>
        </Confirm>
      )}
    </section>
  );
}
