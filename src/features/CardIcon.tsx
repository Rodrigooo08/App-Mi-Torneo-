import type { CardType } from '../core/fairPlay';

export function CardIcon({ type }: { type: CardType }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3.5 w-2.5 shrink-0 rotate-6 rounded-[2px] ring-1 ring-black/15 ${
        type === 'yellow' ? 'bg-yellow-card' : 'bg-red-card'
      }`}
    />
  );
}
