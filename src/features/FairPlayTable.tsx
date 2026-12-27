import type { FairPlayRow } from '../core/fairPlay';

const COLUMNS = [
  { label: 'PJ', name: 'Partidos jugados', width: 'w-9' },
  { label: 'TA', name: 'Tarjetas amarillas', width: 'w-9' },
  { label: 'TR', name: 'Tarjetas rojas', width: 'w-9' },
  { label: 'Pts', name: 'Puntos de juego limpio', width: 'w-[52px] pr-3' },
];

// Without card data the table shows dashes, because a zero would mean "no cards".
type Props = { rows: FairPlayRow[]; hasCards: boolean };

export function FairPlayTable({ rows, hasCards }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <table className="w-full table-fixed border-collapse text-center text-sm font-medium text-soft">
        <caption className="sr-only">Juego limpio por equipo</caption>
        <thead className="bg-brand text-xs font-bold text-white">
          <tr>
            <th scope="col" className="py-2.5 pl-3 text-left">Equipo</th>
            {COLUMNS.map((column) => (
              <th key={column.label} scope="col" className={column.width}>
                <abbr title={column.name} className="no-underline">{column.label}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team.id} className="odd:bg-chip">
              <th scope="row" className="py-[11px] pl-3 text-left font-medium break-words">
                <span className="block border-l-4 pl-2" style={{ borderColor: row.team.color }}>
                  {row.team.name}
                </span>
              </th>
              <td>{row.played}</td>
              <td>{hasCards ? row.yellow : '—'}</td>
              <td>{hasCards ? row.red : '—'}</td>
              <td className="pr-3 font-bold text-accent">{hasCards ? row.points : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
