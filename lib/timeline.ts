import { CHRONOLOGY } from './releases';

const DAY = 86_400_000;

export function toTime(iso: string) {
  return Date.parse(`${iso}T12:00:00Z`);
}

export function daysBetween(a: string, b: string) {
  return Math.round((toTime(b) - toTime(a)) / DAY);
}

/** the ruler runs from the first of the debut month to the end of the latest month */
export const RANGE = (() => {
  const first = CHRONOLOGY[0].date;
  const last = CHRONOLOGY[CHRONOLOGY.length - 1].date;
  const [fy, fm] = first.split('-').map(Number);
  const [ly, lm] = last.split('-').map(Number);
  const start = Date.UTC(fy, fm - 1, 1, 0, 0, 0);
  const end = Date.UTC(ly, lm, 1, 0, 0, 0); // first day of the month after
  const months: { t: number; y: number; m: number }[] = [];
  for (let y = fy, m = fm - 1; Date.UTC(y, m, 1) < end; m++) {
    if (m > 11) {
      m = 0;
      y++;
    }
    months.push({ t: Date.UTC(y, m, 1), y, m });
  }
  return { start, end, months };
})();

export function timeToRatio(t: number) {
  return (t - RANGE.start) / (RANGE.end - RANGE.start);
}

/** horizontal room between two releases, in vw: silence between them becomes distance */
export function gapForDays(days: number) {
  if (days >= 180) return 40;
  return 3 + Math.min(days, 60) * 0.22;
}
