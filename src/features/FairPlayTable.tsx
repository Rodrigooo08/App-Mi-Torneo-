import type { CardType, FairPlayRow } from '../core/fairPlay';
import { CardIcon } from './CardIcon';
import { TeamName } from './TeamName';

const COLUMNS: { label: string; name: string; width: string; card?: CardType }[] = [
  { label: 'PJ', name: 'Partidos jugados', width: 'w-9' },
  { label: 'TA', name: 'Tarjetas amarillas', width: 'w-12', card: 'yellow' },
  { label: 'TR', name: 'Tarjetas rojas', width: 'w-12', card: 'red' },
  { label: 'Pts', name: 'Puntos de juego limpio', width: 'w-[52px] pr-3' },
];

// Without card data the table shows dashes, because a zero would mean "no cards".
type Props = { rows: FairPlayRow[]; hasCards: boolean };

export function FairPlayTable({ rows, hasCards }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <table className="w-full table-fixed border-collapse text-center text-sm font-medium text-soft">
        <caption className="sr-only">Juego limpio por equipo</caption>
        <thead className="bg-header font-display text-sm font-bold tracking-wide text-white">
          <tr>
            <th scope="col" className="py-2.5 pl-3 text-left">Equipo</th>
            {COLUMNS.map((column) => (
              <th key={column.label} scope="col" className={column.width}>
                <span className="inline-flex items-center gap-1">
                  {column.card && <CardIcon type={column.card} />}
                  <abbr title={column.name} className="no-underline">{column.label}</abbr>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team.id} className="motion-row border-t border-line">
              <th scope="row" className="py-3 pl-3 text-left font-semibold text-ink">
                <TeamName team={row.team} />
              </th>
              <td>{row.played}</td>
              <td>{hasCards ? row.yellow : '—'}</td>
              <td>{hasCards ? row.red : '—'}</td>
              <td className="pr-3 font-display text-xl font-extrabold text-accent">{hasCards ? row.points : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
