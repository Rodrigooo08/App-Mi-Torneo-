import type { ReactNode } from 'react';

type Props = { selected: boolean; grow?: boolean; onClick: () => void; children: ReactNode };

export function Tab({ selected, grow = false, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 min-w-11 shrink-0 rounded-full border text-sm whitespace-nowrap ${grow ? 'flex-1 px-3' : 'px-4'} ${
        selected ? 'border-brand bg-brand font-semibold text-white' : 'border-line bg-card font-medium text-soft'
      }`}
    >
      {children}
    </button>
  );
}
