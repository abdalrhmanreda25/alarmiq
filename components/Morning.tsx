"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import type { Content } from "../content/types";

const EARLIEST = 4 * 60;
const LATEST_START = 8 * 60;
const STEP = 5;
/** The app refuses gaps under a minute; two keeps the example sensible. */
const MIN_GAP = 2;
const MAX_SPAN = 120;
const MIN_COUNT = 2;
const MAX_COUNT = 30;

const clock = (minutes: number) => {
  const m = Math.round(minutes);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/**
 * The top of the home page: a morning whose alarms stand along the horizon.
 * Moving the first alarm later raises the sun.
 */
export function Morning({ t, header, children }: { t: Content["home"]["demo"]; header: ReactNode; children: ReactNode }) {
  const [start, setStart] = useState(6 * 60 + 30);
  const [chosenSpan, setSpan] = useState(60);
  const [count, setCount] = useState(7);
  const id = useId();

  // More alarms need more room, so adding them can push the last one later.
  const minSpan = Math.ceil(((count - 1) * MIN_GAP) / STEP) * STEP;
  const span = Math.max(chosenSpan, minSpan);
  const gap = span / (count - 1);
  const times = Array.from({ length: count }, (_, i) => start + gap * i);
  // Labels thin out as alarms crowd together; the ends always keep theirs.
  const every = Math.ceil((count - 1) / 6);
  const labelled = (i: number) => i === count - 1 || (i % every === 0 && count - 1 - i >= every);

  const summary = (Number.isInteger(gap) ? t.summary : t.summaryAbout)
    .replace("{n}", String(count))
    .replace("{gap}", String(Math.round(gap)));

  const dawn = (start - EARLIEST) / (LATEST_START - EARLIEST);

  return (
    <div className="morning" style={{ "--dawn": dawn } as CSSProperties}>
      <div className="sky">
        {header}
        {children}
        <div className="horizon" aria-hidden="true">
          <div className="sun" />
          <ol className="posts">
            {times.map((time, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                {labelled(i) && <span>{clock(time)}</span>}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <form className="ground" aria-label={t.label} onSubmit={(e) => e.preventDefault()}>
        <div className="dial">
          <label htmlFor={`${id}-start`}>{t.first}</label>
          <output htmlFor={`${id}-start`}>{clock(start)}</output>
          <input
            id={`${id}-start`} type="range" min={EARLIEST} max={LATEST_START} step={STEP}
            value={start} aria-valuetext={clock(start)}
            onChange={(e) => setStart(Number(e.target.value))}
          />
        </div>
        <div className="dial">
          <label htmlFor={`${id}-end`}>{t.last}</label>
          <output htmlFor={`${id}-end`}>{clock(start + span)}</output>
          <input
            id={`${id}-end`} type="range" min={minSpan} max={MAX_SPAN} step={STEP}
            value={span} aria-valuetext={clock(start + span)}
            onChange={(e) => setSpan(Number(e.target.value))}
          />
        </div>
        <div className="dial" role="group" aria-labelledby={`${id}-count`}>
          <span id={`${id}-count`} className="dial-label">{t.count}</span>
          <output>{count}</output>
          <div className="stepper">
            <button type="button" aria-label={t.fewer} disabled={count <= MIN_COUNT} onClick={() => setCount(count - 1)}>−</button>
            <button type="button" aria-label={t.more} disabled={count >= MAX_COUNT} onClick={() => setCount(count + 1)}>+</button>
          </div>
        </div>
        <p className="summary" aria-live="polite">{summary}</p>
      </form>
    </div>
  );
}
