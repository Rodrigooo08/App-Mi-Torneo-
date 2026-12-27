import type { ReactNode } from 'react';

type Props = { selected: boolean; grow?: boolean; onClick: () => void; children: ReactNode };

export function Tab({ selected, grow = false, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 min-w-11 rounded-lg px-2.5 text-[13px] whitespace-nowrap ${grow ? 'flex-1' : 'shrink-0'} ${
        selected ? 'bg-accent font-bold text-on-accent' : 'bg-chip font-medium text-soft'
      }`}
    >
      {children}
    </button>
  );
}
