type Props<Id extends string> = {
  label: string;
  options: readonly { id: Id; name: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
};

export function Segments<Id extends string>({ label, options, selected, onSelect }: Props<Id>) {
  return (
    <div role="group" aria-label={label} className="flex gap-0.5 rounded-[10px] bg-card p-[3px]">
      {options.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === selected}
          onClick={() => onSelect(id)}
          className={`min-h-11 flex-1 rounded-[7px] text-[13px] ${
            id === selected ? 'bg-brand font-bold text-white' : 'font-medium text-soft'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
