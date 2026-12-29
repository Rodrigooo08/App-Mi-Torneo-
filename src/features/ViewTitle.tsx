type Props = { title: string; detail?: string };

export function ViewTitle({ title, detail }: Props) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="flex-1 font-display text-2xl leading-7 font-bold first-letter:uppercase">{title}</h2>
      {detail && (
        <span className="font-display text-sm font-bold tracking-wider text-soft uppercase">{detail}</span>
      )}
    </div>
  );
}
