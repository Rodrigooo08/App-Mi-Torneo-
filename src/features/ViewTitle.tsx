type Props = { title: string; detail?: string };

export function ViewTitle({ title, detail }: Props) {
  return (
    <div className="flex min-h-8 items-center gap-2 px-1">
      <h2 className="flex-1 font-display text-xl leading-6 font-bold first-letter:uppercase">{title}</h2>
      {detail && (
        <span className="rounded-lg bg-tint px-2 font-display text-sm leading-6 font-bold tracking-wide whitespace-nowrap text-accent uppercase">
          {detail}
        </span>
      )}
    </div>
  );
}
