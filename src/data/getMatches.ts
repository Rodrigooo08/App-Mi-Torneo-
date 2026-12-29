import { parseDate, parseTime, type FixtureMatch } from '../core/fixture';
import { parseStartedAt } from '../core/matchClock';
import { readSheet } from './readSheet';

const toGoals = (value = '') => (value === '' ? null : Number(value));

export async function getMatches(): Promise<FixtureMatch[]> {
  const rows = await readSheet(import.meta.env.VITE_MATCHES_CSV_URL);
  return rows.map((row) => ({
    id: row.id,
    category_id: row.category_id,
    phase: row.phase,
    round: row.round?.trim().toLowerCase() ?? '',
    date: parseDate(row.date),
    time: parseTime(row.time),
    field: row.field ?? '',
    status: row.status,
    started_at: parseStartedAt(row.started_at),
    home_id: row.home_id,
    away_id: row.away_id,
    home_goals: toGoals(row.home_goals),
    away_goals: toGoals(row.away_goals),
    home_penalties: toGoals(row.home_penalties),
    away_penalties: toGoals(row.away_penalties),
  }));
}
