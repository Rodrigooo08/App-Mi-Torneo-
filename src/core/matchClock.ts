import { parseDate } from './fixture';

// The Apps Script in scripts/matchClock.gs finishes the matches with these same times.
export const HALF_MINUTES = 20;
export const BREAK_MINUTES = 5;

export type MatchClock = {
  stage: 'first' | 'break' | 'second' | 'over';
  time: string | null; // MM:SS played, null while the ball is not in play
};

// Reads "2027-01-08 09:03:12", always in Argentina time. Returns milliseconds.
export function parseStartedAt(value = ''): number | null {
  const [day, time] = value.trim().split(/[ T]+/);
  const date = parseDate(day);
  const parts = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time ?? '');
  if (!date || !parts) return null;
  const [, hour, minute, second = '00'] = parts;
  const start = Date.parse(`${date}T${hour.padStart(2, '0')}:${minute}:${second}-03:00`);
  return Number.isNaN(start) ? null : start;
}

const format = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60].map((value) => String(value).padStart(2, '0')).join(':');

export function getMatchClock(startedAt: number, now: number): MatchClock {
  const half = HALF_MINUTES * 60;
  const pause = BREAK_MINUTES * 60;
  // A phone whose clock runs behind must not show negative time.
  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1000));
  if (elapsed < half) return { stage: 'first', time: format(elapsed) };
  if (elapsed < half + pause) return { stage: 'break', time: null };
  if (elapsed < 2 * half + pause) return { stage: 'second', time: format(elapsed - pause) };
  return { stage: 'over', time: null };
}
