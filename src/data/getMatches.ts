import type { Match } from '../core/standings';
import { readSheet } from './readSheet';

const toGoals = (value: string) => (value === '' ? null : Number(value));

export async function getMatches(): Promise<Match[]> {
  const rows = await readSheet(import.meta.env.VITE_MATCHES_CSV_URL);
  return rows.map((row) => ({
    id: row.id,
    category_id: row.category_id,
    phase: row.phase,
    status: row.status,
    home_id: row.home_id,
    away_id: row.away_id,
    home_goals: toGoals(row.home_goals),
    away_goals: toGoals(row.away_goals),
  }));
}
