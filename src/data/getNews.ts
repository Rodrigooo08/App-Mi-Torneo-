import { parseNews, type NewsItem } from './parseNews';

// The club's site is static: its news are written in noticias.html. VITE_NEWS_URL can point
// to the published page instead, if its server allows reads from other sites (CORS).
const NEWS_URL =
  import.meta.env.VITE_NEWS_URL ||
  'https://raw.githubusercontent.com/Rodrigooo08/PaginaClubDeReyes/main/noticias.html';

export async function getNews(): Promise<NewsItem[]> {
  const response = await fetch(NEWS_URL, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Could not load news');
  const news = parseNews(await response.text(), NEWS_URL);
  // The page always has news, so none means its structure changed.
  if (news.length === 0) throw new Error('No news found in the page');
  return news;
}
