import { pop } from './pop';

type Props<Id extends string> = {
  label: string;
  options: readonly { id: Id; name: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
};

export function Segments<Id extends string>({ label, options, selected, onSelect }: Props<Id>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full border border-line bg-card p-1 shadow-card">
      {options.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === selected}
          onClick={(event) => {
            if (id !== selected) pop(event.currentTarget);
            onSelect(id);
          }}
          className={`min-h-11 flex-1 rounded-full px-2 text-sm ${
            id === selected ? 'bg-brand font-semibold text-white' : 'font-medium text-soft'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
