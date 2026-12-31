import { Megaphone } from 'lucide-react';
import type { Sponsor } from '../data/sponsors';

const BOX = 'motion-card mt-auto flex min-h-14 items-center gap-3 rounded-lg border border-dashed border-soft/50 bg-chip px-3 py-2';

export function AdSlot({ sponsor }: { sponsor?: Sponsor }) {
  const content = (
    <>
      {sponsor?.logo ? (
        <img src={sponsor.logo} alt="" loading="lazy" className="size-10 shrink-0 rounded-lg bg-white object-contain" />
      ) : (
        <Megaphone aria-hidden="true" strokeWidth={1.5} className="size-6 shrink-0 text-accent opacity-60" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-2xs font-semibold tracking-widest text-soft">
          {sponsor ? 'AUSPICIANTE' : 'PUBLICIDAD'}
        </span>
        <span className="block font-display text-base leading-5 font-bold break-words">
          {sponsor?.name ?? 'Espacio disponible para auspiciantes'}
        </span>
        {sponsor?.text && <span className="block text-sm text-soft">{sponsor.text}</span>}
      </span>
    </>
  );

  return sponsor?.url ? (
    <a href={sponsor.url} target="_blank" rel="noopener sponsored" className={BOX}>
      {content}
    </a>
  ) : (
    <aside aria-label="Publicidad" className={BOX}>
      {content}
    </aside>
  );
}
