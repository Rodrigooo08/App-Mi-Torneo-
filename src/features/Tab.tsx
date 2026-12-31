import type { ReactNode } from 'react';
import { pop } from './pop';

type Props = { selected: boolean; onClick: () => void; children: ReactNode };

export function Tab({ selected, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={(event) => {
        if (!selected) pop(event.currentTarget);
        onClick();
      }}
      className={`motion-pill relative min-h-11 min-w-11 shrink-0 flex-auto rounded-md px-2.5 text-sm whitespace-nowrap ${
        selected ? 'bg-brand font-semibold text-white' : 'font-medium text-soft'
      }`}
    >
      {children}
    </button>
  );
}

export function TabBar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="no-scrollbar flex shrink-0 gap-0.5 overflow-x-auto rounded-lg border border-line bg-card p-0.5 shadow-card"
    >
      {children}
    </div>
  );
}
