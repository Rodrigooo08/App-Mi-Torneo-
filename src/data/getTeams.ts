import type { Team } from '../core/standings';
import { readSheet } from './readSheet';

export async function getTeams(): Promise<Team[]> {
  const rows = await readSheet(import.meta.env.VITE_TEAMS_CSV_URL);
  return rows.map((row) => ({
    id: row.id,
    category_id: row.category_id,
    name: row.name,
    color: row.color,
    draw_order: Number(row.draw_order) || undefined,
    group: row.group?.trim().toUpperCase() || undefined,
  }));
}


// import Papa from 'papaparse';

// export type Team = { id: string;
//      category_id: string; 
//      name: string; 
//      color: string 
//     };

// export async function getTeams(): Promise<Team[]> {
//   const response = await fetch(import.meta.env.VITE_TEAMS_CSV_URL);
//   if (!response.ok) throw new Error('Could not load teams');
//   const csv = await response.text();
//   return Papa.parse<Team>(csv, { header: true, skipEmptyLines: true }).data;
// }