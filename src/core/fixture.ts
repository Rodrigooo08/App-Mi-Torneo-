import type { Match, Team } from './standings';

export type FixtureMatch = Match & {
  round: string;
  date: string | null; // YYYY-MM-DD
  time: string | null; // HH:MM
  field: string;
  home_penalties: number | null;
  away_penalties: number | null;
  started_at?: number | null; // milliseconds, set when the match goes live
};

export type FixtureSection = { title: string; matches: FixtureMatch[] };

const PHASE_NAMES: Record<string, string> = {
  league: 'Fase de grupos',
  gold: 'Copa de Oro',
  silver: 'Copa de Plata',
};

const PHASE_ORDER = Object.keys(PHASE_NAMES);

const pad = (value: string | number) => String(value).padStart(2, '0');

// Accepts 2027-01-08 and 8/1/2027 (day first), the formats Google Sheets publishes.
export function parseDate(value = ''): string | null {
  const text = value.trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  const local = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text);
  if (!iso && !local) return null;
  const [year, month, day] = iso ? iso.slice(1) : local!.slice(1).reverse();

  const date = `${year}-${pad(month)}-${pad(day)}`;
  const parsed = new Date(`${date}T00:00:00Z`);
  const isReal = !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
  return isReal ? date : null;
}

// Accepts 9:00, 09:00:00 and 3:00 PM.
export function parseTime(value = ''): string | null {
  const parts = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])?\.?\s*(?:m\.?)?$/i.exec(value.trim());
  if (!parts) return null;
  const meridiem = parts[3]?.toLowerCase();
  let hour = Number(parts[1]);
  if (meridiem) hour = (hour % 12) + (meridiem === 'p' ? 12 : 0);
  return hour < 24 && Number(parts[2]) < 60 ? `${pad(hour)}:${parts[2]}` : null;
}

// Dates in order. A null at the end means there are matches without a date.
export function getDates(matches: FixtureMatch[]): (string | null)[] {
  const dates = [...new Set(matches.map((match) => match.date))];
  const known = dates.filter((date) => date !== null).sort();
  return dates.includes(null) ? [...known, null] : known;
}

// Today if there are matches, otherwise the next date, otherwise the last one played.
export function pickDate(dates: (string | null)[], today: string): string | null {
  const known = dates.filter((date) => date !== null);
  return known.find((date) => date >= today) ?? known.at(-1) ?? null;
}

export const getPhaseName = (phase: string) => PHASE_NAMES[phase] ?? phase;

const phaseRank = (phase: string) => {
  const index = PHASE_ORDER.indexOf(phase);
  return index === -1 ? PHASE_ORDER.length : index;
};

const byTime = (a: FixtureMatch, b: FixtureMatch) =>
  (a.time ?? '99').localeCompare(b.time ?? '99') ||
  a.field.localeCompare(b.field, 'es', { numeric: true });

// One section per group when the teams have groups, otherwise one per phase.
export function getSections(matches: FixtureMatch[], teams: Map<string, Team>): FixtureSection[] {
  const sections = new Map<string, FixtureSection & { rank: number }>();

  for (const match of matches) {
    const group = match.phase === 'league' ? teams.get(match.home_id)?.group : undefined;
    const title = group ? `Grupo ${group}` : getPhaseName(match.phase);
    const section = sections.get(title) ?? { title, matches: [], rank: phaseRank(match.phase) };
    section.matches.push(match);
    sections.set(title, section);
  }

  return [...sections.values()]
    .sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title, 'es', { numeric: true }))
    .map((section) => ({ title: section.title, matches: section.matches.sort(byTime) }));
}
