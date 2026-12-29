export type NewsItem = {
  title: string;
  topic: string; // e.g. "Deportes" or "Destacado"
  detail: string; // date or subject, free text as written on the site
  paragraphs: string[];
  images: { src: string; alt: string }[];
};

const clean = (element: Element | null | undefined) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

// Reads the <article> elements of the club's noticias.html. Only text and image URLs
// are taken, never markup, so nothing in the page can run inside the app.
export function parseNews(html: string, pageUrl: string): NewsItem[] {
  const page = new DOMParser().parseFromString(html, 'text/html');
  return [...page.querySelectorAll('main article')].flatMap((article) => {
    const title = clean(article.querySelector('h2, h3'));
    if (!title) return [];
    const [topic, detail] = article.querySelectorAll('span');
    return [
      {
        title,
        topic: clean(topic),
        detail: clean(detail),
        paragraphs: [...article.querySelectorAll('p')].map(clean).filter(Boolean),
        images: [...article.querySelectorAll('img')].flatMap((image) => {
          const src = image.getAttribute('src');
          const url = src && URL.canParse(src, pageUrl) ? new URL(src, pageUrl) : null;
          return url?.protocol === 'https:' ? [{ src: url.href, alt: image.getAttribute('alt') ?? '' }] : [];
        }),
      },
    ];
  });
}
