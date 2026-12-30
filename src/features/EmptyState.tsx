import type { LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  title: string;
  text?: string;
  action?: { label: string; onClick: () => void };
};

export function EmptyState({ icon: Icon, title, text, action }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-card px-6 py-8 text-center shadow-card">
      <Icon aria-hidden="true" strokeWidth={1.5} className="motion-float size-16 text-accent opacity-40" />
      <p className="font-display text-2xl leading-7 font-bold">{title}</p>
      {text && <p className="text-[15px] text-soft">{text}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-2 min-h-11 rounded-full border border-line px-5 text-sm font-semibold text-accent hover:bg-chip"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
