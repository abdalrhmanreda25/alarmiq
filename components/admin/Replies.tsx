"use client";

import type { User } from "firebase/auth";
import { useState, type FormEvent } from "react";
import { MAX_REPLY_TITLE, MAX_SAVED_REPLIES, MAX_TEXT, type SavedReply } from "../../lib/support-types";
import { api } from "./client";
import { newId } from "./format";
import { Icon } from "./icons";
import { Card, Confirm, Empty, Field, LoadError, Modal, Status, done, failed, type Note } from "./parts";

export function Replies({ user, items, onRetry, onSaved }: {
  user: User;
  items: SavedReply[] | null;
  onRetry: () => void;
  onSaved: (items: SavedReply[]) => void;
}) {
  const [editing, setEditing] = useState<SavedReply | null>(null);
  const [deleting, setDeleting] = useState<SavedReply | null>(null);
  const [errors, setErrors] = useState<{ title?: string; text?: string }>({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  async function save(next: SavedReply[], message: string) {
    setBusy(true);
    setNote(null);
    try {
      onSaved((await api<{ items: SavedReply[] }>(user, "replies/", { method: "PUT", body: JSON.stringify({ items: next }) })).items);
      setEditing(null);
      setNote(done(message));
    } catch {
      setNote(failed("ما اتحفظش. جرّب تاني."));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!editing || !items) return;
    const found = {
      title: editing.title.trim() ? undefined : "اكتب اسم للرد عشان تعرفه.",
      text: editing.text.trim() ? undefined : "اكتب نص الرد.",
    };
    setErrors(found);
    if (found.title || found.text) return;
    const exists = items.some((r) => r.id === editing.id);
    void save(exists ? items.map((r) => (r.id === editing.id ? editing : r)) : [...items, editing], "الرد اتحفظ.");
  }

  const edit = (reply: SavedReply) => {
    setErrors({});
    setNote(null);
    setEditing(reply);
  };
  const add = (
    <button type="button" className="button primary" disabled={!items || items.length >= MAX_SAVED_REPLIES} onClick={() => edit({ id: newId(), title: "", text: "" })}>
      <Icon name="add" />رد جديد
    </button>
  );

  return (
    <Card title="الردود المحفوظة" about="بتختار منها من تحت خانة الرد في أي محادثة" action={add}>
      {!editing && <Status note={note} />}
      {items === null ? <LoadError onRetry={onRetry}>الردود لسه ما اتحملتش.</LoadError> : !items.length ? (
        <Empty icon="replies"><p>مفيش ردود محفوظة. احفظ الردود اللي بتكررها، زي خطوات حل مشكلة معينة.</p></Empty>
      ) : (
        <ul className="replies">
          {items.map((reply) => (
            <li key={reply.id}>
              <div><b>{reply.title}</b><p dir="auto">{reply.text}</p></div>
              <button type="button" className="icon-button" aria-label={`عدّل ${reply.title}`} title="تعديل" onClick={() => edit(reply)}><Icon name="edit" /></button>
              <button type="button" className="icon-button red" aria-label={`امسح ${reply.title}`} title="مسح" onClick={() => setDeleting(reply)}><Icon name="trash" /></button>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <Modal title={items?.some((r) => r.id === editing.id) ? "تعديل الرد" : "رد جديد"} onClose={() => setEditing(null)}>
          <form className="form" noValidate onSubmit={submit}>
            <Field label="اسم الرد" error={errors.title} length={editing.title.length} max={MAX_REPLY_TITLE}>
              {(control) => <input {...control} data-focus name="title" maxLength={MAX_REPLY_TITLE} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />}
            </Field>
            <Field label="نص الرد" error={errors.text} length={editing.text.length} max={MAX_TEXT}>
              {(control) => <textarea {...control} name="text" dir="auto" rows={6} maxLength={MAX_TEXT} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />}
            </Field>
            <div className="actions">
              <button type="submit" className="button primary" disabled={busy}>{busy ? "جارٍ الحفظ…" : "احفظ"}</button>
              <button type="button" className="button" onClick={() => setEditing(null)}>إلغاء</button>
              <Status note={note} />
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Confirm title={`تمسح "${deleting.title}"؟`} action="امسحه" onNo={() => setDeleting(null)}
          onYes={() => { setDeleting(null); void save(items!.filter((r) => r.id !== deleting.id), "الرد اتمسح."); }}>
          <p>مش هيظهر تاني في قايمة الردود. الرسائل اللي بعتها قبل كده مش هتتأثر.</p>
        </Confirm>
      )}
    </Card>
  );
}
