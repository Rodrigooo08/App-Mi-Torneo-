import { parseCardType, type Card } from '../core/fairPlay';
import { readSheet } from './readSheet';

// Null while the cards sheet is not published, so that "no data" is not shown as "no cards".
export async function getCards(): Promise<Card[] | null> {
  const url = import.meta.env.VITE_CARDS_CSV_URL;
  if (!url) return null;
  const rows = await readSheet(url);
  return rows.flatMap((row) => {
    const type = parseCardType(row.type);
    return type ? [{ match_id: row.match_id, player_id: row.player_id, type }] : [];
  });
}
