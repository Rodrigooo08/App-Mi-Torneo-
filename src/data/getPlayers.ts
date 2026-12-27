import type { Player } from '../core/players';
import { readSheet } from './readSheet';

// Empty while the players sheet is not published.
export async function getPlayers(): Promise<Player[]> {
  const url = import.meta.env.VITE_PLAYERS_CSV_URL;
  if (!url) return [];
  const rows = await readSheet(url);
  return rows.map((row) => ({ id: row.id, team_id: row.team_id, display_name: row.display_name }));
}
