const time = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" });
const dateTime = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const weekday = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });
const full = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });
const longDay = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const short = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short" });

export const formatTime = (at: number) => time.format(at);
export const formatDateTime = (at: number) => dateTime.format(at);
export const formatDate = (at: number) => full.format(at);
/** A day written "2027-02-08", which is the same day wherever it is read. */
export const formatLongDay = (day: string) => longDay.format(Date.parse(day));
export const formatShortDate = (at: number) => short.format(at);

/** Only the time when it was today. */
export const when = (at: number) => (new Date(at).toDateString() === new Date().toDateString() ? time : dateTime).format(at);

export function dayOf(at: number): string {
  const day = new Date(at).toDateString();
  if (day === new Date().toDateString()) return "النهارده";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return day === yesterday.toDateString() ? "امبارح" : weekday.format(at);
}

/** Arabic counting: one, two, 3 to 10 in the plural, 11 and up in the singular. */
export function countOf(count: number, [one, two, few, many]: [string, string, string, string]): string {
  if (count === 1) return one;
  if (count === 2) return two;
  return `${count} ${count >= 3 && count <= 10 ? few : many}`;
}
export const messageCount = (count: number) => countOf(count, ["رسالة واحدة", "رسالتين", "رسائل", "رسالة"]);

export const platformNames = { android: "أندرويد", ios: "آيفون" } as const;
export const languageNames: Record<string, string> = { ar: "عربي", en: "إنجليزي", fr: "فرنسي" };
export const newId = () => crypto.randomUUID().replaceAll("-", "");
