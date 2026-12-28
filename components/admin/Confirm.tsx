"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A question that needs an answer before something hard to undo. */
export function Confirm({ title, children, action, onYes, onNo }: {
  title: string;
  children: ReactNode;
  action: string;
  onYes: () => void;
  onNo: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    // It would focus the first button, the one that does the damage.
    back.current?.focus();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="confirm-title" onCancel={onNo}>
      <h2 id="confirm-title">{title}</h2>
      {children}
      <div className="actions">
        <button type="button" className="primary risky" onClick={onYes}>{action}</button>
        <button type="button" className="secondary" ref={back} onClick={onNo}>رجوع</button>
      </div>
    </dialog>
  );
}
