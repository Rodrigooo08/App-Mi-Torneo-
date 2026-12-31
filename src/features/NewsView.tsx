import { Newspaper } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getNews } from '../data/getNews';
import type { NewsItem } from '../data/parseNews';
import { BAND_STYLES, getBandDate, getBandKind } from './dateBand';
import { Message } from './Message';
import { ViewTitle } from './ViewTitle';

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
      <Message role="alert">No se pudieron cargar las noticias. Probá de nuevo en unos minutos.</Message>
    ) : (
      <Message role="status">Cargando…</Message>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <ViewTitle title="Noticias del club" />
      {news.map((item) => (
        <NewsCard key={`${item.title}-${item.detail}`} item={item} />
      ))}
    </div>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const label = [item.topic, item.detail].filter(Boolean).join(' · ');
  const date = getBandDate(item.detail);
  return (
    <article className="motion-card panel flex">
      {/* Decoration for screen readers: the label next to it has the whole date. */}
      <div
        aria-hidden="true"
        className={`flex w-14 shrink-0 flex-col items-center pt-3 font-display uppercase ${BAND_STYLES[getBandKind(item)]}`}
      >
        {date ? (
          <>
            <span className="text-3xl leading-7 font-extrabold">{date.day}</span>
            <span className="text-base leading-5 font-bold tracking-wide">{date.month}</span>
          </>
        ) : (
          <Newspaper strokeWidth={1.5} className="size-7" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 px-3 py-2.5">
        {label && <p className="font-display text-xs font-bold tracking-wide text-accent uppercase">{label}</p>}
        <h3 className="font-display text-lg leading-5 font-bold">{item.title}</h3>
        {item.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-sm text-soft">{paragraph}</p>
        ))}
        {item.images.length > 0 && (
          <div className={`mt-1 grid gap-1 ${item.images.length > 1 ? 'grid-cols-2' : ''}`}>
            {item.images.map((image) => (
              <img
                key={image.src}
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="aspect-2/1 w-full rounded-md bg-chip object-cover"
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
