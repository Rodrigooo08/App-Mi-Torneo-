import { useEffect, useState } from 'react';
import { getNews } from '../data/getNews';
import type { NewsItem } from '../data/parseNews';

const REFRESH_MS = 5 * 60 * 1000; // GitHub serves a new version after about 5 minutes

export function NewsView() {
  const [news, setNews] = useState<NewsItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (document.hidden) return;
      getNews()
        .then((items) => {
          if (!active) return;
          setNews(items);
          setFailed(false);
        })
        .catch(() => active && setFailed(true));
    };
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  // If a refresh fails, the news already on screen stay.
  if (!news) {
    return failed ? (
      <p role="alert">No se pudieron cargar las noticias. Probá de nuevo en unos minutos.</p>
    ) : (
      <p role="status">Cargando…</p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-[19px] leading-[25px] font-bold">Noticias del club</h2>
      {news.map((item) => (
        <NewsCard key={`${item.title}-${item.detail}`} item={item} />
      ))}
    </div>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const label = [item.topic, item.detail].filter(Boolean).join(' · ');
  return (
    <article className="overflow-hidden rounded-[14px] border border-line bg-card">
      {label && <p className="bg-brand px-3.5 py-2.5 text-xs font-bold tracking-wider text-accent uppercase">{label}</p>}
      {item.images.length > 0 && (
        <div className={item.images.length > 1 ? 'grid grid-cols-2 gap-0.5' : ''}>
          {item.images.map((image) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              loading="lazy"
              className={`w-full bg-chip object-cover ${item.images.length > 1 ? 'aspect-[3/2]' : 'aspect-[2/1]'}`}
            />
          ))}
        </div>
      )}
      <div className="flex flex-col gap-1.5 px-3.5 py-3">
        <h3 className="text-base leading-5 font-bold">{item.title}</h3>
        {item.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-sm text-soft">{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
