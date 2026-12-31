import type { ReactNode } from 'react';
import { pop } from './pop';

type Props = { selected: boolean; onClick: () => void; children: ReactNode };

// The pill is small, but the button around it keeps the 44px a finger needs.
export function Tab({ selected, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={(event) => {
        if (!selected) pop(event.currentTarget);
        onClick();
      }}
      className="flex min-h-11 min-w-11 shrink-0 items-center rounded-full font-display text-base font-semibold whitespace-nowrap"
    >
      <span
        className={`motion-pill relative w-full rounded-full border px-3 leading-7 ${
          selected ? 'border-brand bg-brand text-white' : 'border-line bg-card text-ink'
        }`}
      >
        {children}
      </span>
    </button>
  );
}

export function TabBar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="no-scrollbar -mx-3 -my-1.5 flex shrink-0 gap-1.5 overflow-x-auto px-3 *:first:ml-auto *:last:mr-auto"
    >
      {children}
    </div>
  );
}
