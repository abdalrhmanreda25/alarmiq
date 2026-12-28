"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { bannerLanguages, type BannerLanguage, type BannerText } from "../../lib/app-control-types";
import { languageNames } from "./format";
import { Icon, type IconName } from "./icons";

export type Note = { ok: boolean; text: string } | null;
export const done = (text: string): Note => ({ ok: true, text });
export const failed = (text: string): Note => ({ ok: false, text });

/** What came of the last action. Always present, so screen readers hear it change. */
export const Status = ({ note }: { note: Note }) => (
  <p role="status" className={`status ${note ? (note.ok ? "ok" : "bad") : ""}`}>
    {note && <><Icon name={note.ok ? "success" : "urgent"} /><span>{note.text}</span></>}
  </p>
);

export const Card = ({ title, about, action, className = "", children }: {
  title?: string;
  about?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section className={`card ${className}`}>
    {title && (
      <header className="card-header">
        <div>
          <h2>{title}</h2>
          {about && <p>{about}</p>}
        </div>
        {action}
      </header>
    )}
    {children}
  </section>
);

export type Tone = "good" | "warn" | "bad" | "accent" | "plain";
export const Badge = ({ tone = "plain", children }: { tone?: Tone; children: ReactNode }) => (
  <span className={`badge ${tone}`}>{children}</span>
);

export const Empty = ({ icon, children }: { icon: IconName; children: ReactNode }) => (
  <div className="empty"><Icon name={icon} />{children}</div>
);

/** Card-shaped placeholders, so nothing jumps when the real content arrives. */
export const Skeleton = ({ heights }: { heights: number[] }) => (
  <div className="skeletons" role="status">
    <span className="sr">جارٍ التحميل</span>
    {heights.map((height, i) => <div key={i} className="skeleton" style={{ height }} />)}
  </div>
);

export const LoadError = ({ onRetry, children }: { onRetry: () => void; children: ReactNode }) => (
  <div className="empty" role="alert">
    <Icon name="warning" />
    <p>{children}</p>
    <button type="button" className="button" onClick={onRetry}>حاول تاني</button>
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
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {max !== undefined && max - length <= max / 3 && <small dir="ltr">{length} / {max}</small>}
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined })}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export const FieldError = ({ id, children }: { id: string; children: ReactNode }) => (
  <p id={id} className="field-error"><Icon name="urgent" /><span>{children}</span></p>
);

/** One choice out of a few, all in view. */
export function Tabs<T extends string>({ label, name, options, value, onChange }: {
  label: string;
  name: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="tabs" aria-label={label}>
      {options.map((option) => (
        <label key={option.value}>
          <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Which language is being written, and which already are. */
export const LanguageTabs = ({ name, written, value, onChange }: {
  name: string;
  written: BannerText;
  value: BannerLanguage;
  onChange: (language: BannerLanguage) => void;
}) => (
  <Tabs label="اللغة" name={name} value={value} onChange={onChange}
    options={bannerLanguages.map((language) => ({
      value: language,
      label: <>{languageNames[language]}{written[language]?.trim() && <><Icon name="success" /><span className="sr">مكتوب</span></>}</>,
    }))} />
);

/** Same order as the app: own language, English, Arabic, any. */
export const pickText = (texts: BannerText, language: BannerLanguage) =>
  [texts[language], texts.en, texts.ar, texts.fr].map((text) => text?.trim()).find(Boolean) ?? "";

export function linkProblem(url: string): string | undefined {
  if (!url.trim()) return "اكتب اللينك اللي هيتفتح.";
  try {
    if (new URL(url).protocol === "https:") return;
  } catch {}
  return "اللينك لازم يكون كامل ويبدأ بـ https://";
}

/** Opens over the page; sends focus back to where it was once it is gone. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const element = dialog.current!;
    element.showModal();
    // By default it is the first button, which in a question does the damage.
    element.querySelector<HTMLElement>("[data-focus]")?.focus();
    return () => opener?.focus();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby={id} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <h2 id={id}>{title}</h2>
      {children}
    </dialog>
  );
}

/** A question that needs an answer before something hard to undo. */
export const Confirm = ({ title, children, action, onYes, onNo }: {
  title: string;
  children: ReactNode;
  action: string;
  onYes: () => void;
  onNo: () => void;
}) => (
  <Modal title={title} onClose={onNo}>
    <div className="modal-text">{children}</div>
    <div className="actions">
      <button type="button" className="button danger" onClick={onYes}>{action}</button>
      <button type="button" className="button" data-focus onClick={onNo}>رجوع</button>
    </div>
  </Modal>
);
