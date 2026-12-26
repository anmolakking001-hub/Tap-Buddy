import type { Season } from './types';

/** Today's date in India as YYYY-MM-DD. */
const today = (now: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

/** The season to show: it switches itself off after its last day. */
export const activeSeason = (season: Season | undefined, end: string | null | undefined, now = new Date()): Season =>
  !season || season === 'none' || (end && today(now) > end) ? 'none' : season;

/** The next 10 January, the default last day. */
export function defaultSeasonEnd(now = new Date()): string {
  const [year, month, day] = today(now).split('-').map(Number) as [number, number, number];
  return `${month === 1 && day <= 10 ? year : year + 1}-01-10`;
}

/** The year being welcomed: next year in December. */
export function newYear(now = new Date()): number {
  const [year, month] = today(now).split('-').map(Number) as [number, number];
  return month === 12 ? year + 1 : year;
}
