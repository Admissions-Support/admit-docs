// Dates for the demo data. Admit's API checks dates against today's real date (application
// windows, deadlines, cancellation notice), so the seed works out every date from the day it runs.
// A fresh seed then always shows a "current" and a "next" school year, whenever it is run.

const DAY = 24 * 60 * 60 * 1000;

/** The UTC midnight of the day the seed runs */
export const TODAY = new Date(new Date().toISOString().slice(0, 10));

/** The calendar year the current school year starts in (school years start in August) */
export const CURRENT_YEAR_START = TODAY.getUTCMonth() >= 7 ? TODAY.getUTCFullYear() : TODAY.getUTCFullYear() - 1;

export function date(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDays(d, days) {
  return new Date(d.getTime() + days * DAY);
}

/** A school year's name: 2026-27 */
export function yearName(startYear) {
  return `${startYear}-${String(startYear + 1).slice(-2)}`;
}

/** The next weekday on or after a date (Monday to Friday) */
export function weekdayOnOrAfter(d) {
  let out = d;
  while ([0, 6].includes(out.getUTCDay())) out = addDays(out, 1);
  return out;
}

/**
 * A time of day as Admit stores session times: a date-time on a fixed day. Not 1970: the UK
 * kept British Standard Time (GMT+1) all that year, so 08:30 GMT on 1 January 1970 shows as
 * 09:30 in a UK browser.
 */
export function timeOfDay(hhmm) {
  return `2000-01-01T${hhmm}:00.000Z`;
}

/** A date of birth that makes a child `years` and `months` old on a given date */
export function bornBefore(on, years, months = 0) {
  const d = new Date(on);
  d.setUTCFullYear(d.getUTCFullYear() - years);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d;
}

export const iso = (d) => d.toISOString();
