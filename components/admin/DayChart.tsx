"use client";

import { useState, type KeyboardEvent } from "react";
import { formatShortDate, messageCount } from "./format";

/** The top of the scale: a clean number at or above [most] that halves evenly. */
function ceiling(most: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(most, 1)));
  return [2, 4, 6, 8, 10, 20].map((n) => n * step).find((n) => n >= most) ?? most;
}

/** One column a day, oldest first in reading order. */
export function DayChart({ days }: { days: { day: string; count: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = ceiling(Math.max(...days.map((d) => d.count)));
  const name = (day: string) => formatShortDate(Date.parse(`${day}T12:00:00`));
  const total = days.reduce((sum, d) => sum + d.count, 0);

  function move(event: KeyboardEvent) {
    // Right to left: the left arrow goes forward in time.
    const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((now) => Math.min(days.length - 1, Math.max(0, (now ?? days.length) + step)));
  }

  return (
    <div className="chart">
      <div className="plot" tabIndex={0} role="img" aria-label={`${messageCount(total)} في آخر ${days.length} يوم. الأسهم بتنقل بين الأيام.`}
        onKeyDown={move} onBlur={() => setActive(null)} onPointerLeave={() => setActive(null)}>
        {[top, top / 2, 0].map((tick) => <span key={tick} className="tick" style={{ bottom: `${(tick / top) * 100}%` }}><b>{tick}</b></span>)}
        <div className="columns-row">
          {days.map(({ day, count }, i) => (
            <div key={day} className={`column ${i === active ? "active" : ""}`} onPointerEnter={() => setActive(i)}>
              {count > 0 && <i style={{ height: `${(count / top) * 100}%` }} />}
              {i === active && (
                <span className={`tip ${i < 4 ? "at-start" : i > days.length - 5 ? "at-end" : ""}`}><b>{count}</b>{name(day)}</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="dates" aria-hidden="true">
        {days.map(({ day }, i) => <span key={day}>{(days.length - 1 - i) % 7 === 0 && name(day)}</span>)}
      </div>
      <details>
        <summary>الأرقام في جدول</summary>
        <table>
          <thead><tr><th>اليوم</th><th>الرسائل</th></tr></thead>
          <tbody>
            {days.filter((d) => d.count).reverse().map((d) => <tr key={d.day}><td>{name(d.day)}</td><td>{d.count}</td></tr>)}
          </tbody>
        </table>
      </details>
    </div>
  );
}
