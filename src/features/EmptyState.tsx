import type { LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  title: string;
  text?: string;
  action?: { label: string; onClick: () => void };
};

export function EmptyState({ icon: Icon, title, text, action }: Props) {
  return (
    <div className="flex flex-col items-center panel gap-1.5 px-4 py-5 text-center">
      <Icon aria-hidden="true" strokeWidth={1.5} className="motion-float size-10 text-accent opacity-40" />
      <p className="font-display text-xl leading-6 font-bold">{title}</p>
      {text && <p className="text-sm text-soft">{text}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-1 min-h-11 rounded-lg border border-line px-5 text-sm font-semibold text-accent hover:bg-chip"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
