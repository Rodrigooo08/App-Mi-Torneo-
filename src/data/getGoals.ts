import { parseOwnGoal, type Goal } from '../core/scorers';
import { readSheet } from './readSheet';

// Empty while the goals sheet is not published.
export async function getGoals(): Promise<Goal[]> {
  const url = import.meta.env.VITE_GOALS_CSV_URL;
  if (!url) return [];
  const rows = await readSheet(url);
  return rows.map((row) => ({ player_id: row.player_id, own_goal: parseOwnGoal(row.own_goal) }));
}
