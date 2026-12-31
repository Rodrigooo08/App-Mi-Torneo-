import type { NewsItem } from '../data/parseNews';

export type BandKind = 'opening' | 'organization' | 'finals';

export const BAND_STYLES: Record<BandKind, string> = {
  opening: 'bg-header-gradient text-white',
  organization: 'bg-tint text-accent',
  finals: 'bg-gold-tint text-gold-ink',
};

const MONTHS =
  'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre';
const DATE = new RegExp(`\\b(\\d{1,2})(?:\\s+(?:y|al|a)\\s+\\d{1,2})?\\s+de\\s+(${MONTHS})\\b`, 'i');

// The first day named in the free text of a news item: "16 y 17 de diciembre de 2026" is 16 dic.
export function getBandDate(detail: string): { day: string; month: string } | null {
  const parts = DATE.exec(detail);
  return parts && { day: parts[1].padStart(2, '0'), month: parts[2].slice(0, 3).toLowerCase() };
}

// The club's site only tags its news by topic, so the finals are told by their title.
export function getBandKind({ title, topic }: Pick<NewsItem, 'title' | 'topic'>): BandKind {
  if (/\b(semi)?final(es)?\b/i.test(`${topic} ${title}`)) return 'finals';
  return /^(comunidad|institucional|organización)$/i.test(topic) ? 'organization' : 'opening';
}
