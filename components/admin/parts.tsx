"use client";

import { useId, type ReactNode } from "react";
import { Icon } from "./icons";

export type Note = { ok: boolean; text: string } | null;
export const done = (text: string): Note => ({ ok: true, text });
export const failed = (text: string): Note => ({ ok: false, text });

/** What came of the last action. Always present, so screen readers hear it change. */
export const Status = ({ note }: { note: Note }) => (
  <p role="status" className={`status ${note ? (note.ok ? "ok" : "bad") : ""}`}>
    {note && <><Icon name={note.ok ? "success" : "urgent"} /><span>{note.text}</span></>}
  </p>
);

/** The app's screen header: a large title, a line under it, round buttons at the end. */
export const PageHeader = ({ title, children, onLeave }: { title: string; children?: ReactNode; onLeave: () => void }) => (
  <header className="page-header">
    <div>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
    <button type="button" className="round" aria-label="تسجيل الخروج" title="تسجيل الخروج" onClick={onLeave}><Icon name="leave" /></button>
  </header>
);

/** Card-shaped placeholders, so nothing jumps when the real content arrives. */
export const Skeleton = ({ heights }: { heights: number[] }) => (
  <div className="skeletons" role="status">
    <span className="sr">جارٍ التحميل</span>
    {heights.map((height, i) => <div key={i} className="skeleton" style={{ height }} />)}
  </div>
);

type Control = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** A labelled input with its error under it and, near the limit, the room left. */
export function Field({ label, error, length = 0, max, children }: {
  label: string;
  error?: string;
  length?: number;
  max?: number;
  children: (control: Control) => ReactNode;
}) {
  const id = useId();
  const left = max === undefined ? Infinity : max - length;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {max !== undefined && left <= max / 3 && <small dir="ltr">{length} / {max}</small>}
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined })}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export const FieldError = ({ id, children }: { id: string; children: ReactNode }) => (
  <p id={id} className="field-error"><Icon name="urgent" /><span>{children}</span></p>
);
