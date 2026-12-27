import type { Team } from '../core/standings';
import { readSheet } from './readSheet';

export type Category = { id: string; name: string };

// While the categories sheet is not published, the list comes from the teams.
export async function getCategories(teams: Team[]): Promise<Category[]> {
  const url = import.meta.env.VITE_CATEGORIES_CSV_URL;
  if (!url) {
    const ids = [...new Set(teams.map((team) => team.category_id))];
    return ids.map((id) => ({ id, name: id === 'm1' ? 'Masculino A' : id }));
  }
  const rows = await readSheet(url);
  return rows.map((row) => ({ id: row.id, name: row.name }));
}
