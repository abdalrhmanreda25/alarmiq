/** Dates here are "2027-02-08", with no time or time zone to go wrong. */
const DAY = 864e5;
export const toDay = (at: number) => new Date(at).toISOString().slice(0, 10);
export const addDays = (day: string, days: number) => toDay(Date.parse(day) + days * DAY);
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric", day: "numeric", timeZone: "UTC" });

/**
 * The first day of the Ramadan under way, or of the next one, by the Umm
 * al-Qura calendar. The app has the same dates in its RamadanCalendar.
 */
export function ramadanStart(today: string): string {
  // The app covers 30 days, and an announcement can start them a day late.
  for (let day = addDays(today, -30); ; day = addDays(day, 1)) {
    const parts = hijri.formatToParts(Date.parse(day));
    const of = (type: string) => parts.find((part) => part.type === type)?.value;
    if (of("month") === "9" && of("day") === "1") return day;
  }
}
