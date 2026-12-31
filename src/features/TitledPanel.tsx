import type { CSSProperties, ReactNode } from 'react';

const TONES = { green: 'bg-brand', gold: 'bg-gold-fill', silver: 'bg-silver-fill' };

export type Tone = keyof typeof TONES;

type Props = { title: string; tone?: Tone; style?: CSSProperties; children: ReactNode };

// A card with its title on a pill over the top edge.
export function TitledPanel({ title, tone = 'green', style, children }: Props) {
  return (
    <section className="relative pt-3" style={style}>
      <h3 className={`title-pill absolute top-0 left-1/2 z-10 -translate-x-1/2 ${TONES[tone]}`}>{title}</h3>
      <div className="panel pt-3">{children}</div>
    </section>
  );
}
