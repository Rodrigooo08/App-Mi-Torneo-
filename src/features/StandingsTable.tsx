import { getCup, type Standing } from '../core/standings';

const COLUMNS = [
  { label: 'PJ', name: 'Partidos jugados', width: 'w-7' },
  { label: 'G', name: 'Ganados', width: 'w-6' },
  { label: 'E', name: 'Empatados', width: 'w-6' },
  { label: 'P', name: 'Perdidos', width: 'w-6' },
  { label: 'DG', name: 'Diferencia de gol', width: 'w-[30px]' },
  { label: 'Pts', name: 'Puntos', width: 'w-[46px] pr-3' },
];

type Props = { caption: string; standings: Standing[]; showCups: boolean };

export function StandingsTable({ caption, standings, showCups }: Props) {
  // The line that separates the two cups goes above the first silver row.
  const firstSilver = showCups ? standings.findIndex((_, index) => getCup(index + 1) === 'silver') : -1;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <table className="w-full table-fixed border-collapse text-center text-sm font-medium text-soft">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-brand text-xs font-bold text-white">
          <tr>
            <th scope="col" className="w-[34px] py-2.5 pl-3">#</th>
            <th scope="col" className="text-left">Equipo</th>
            {COLUMNS.map((column) => (
              <th key={column.label} scope="col" className={column.width}>
                <abbr title={column.name} className="no-underline">{column.label}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {standings.map((row, index) => (
            <tr
              key={row.team.id}
              className={`odd:bg-chip ${index === firstSilver ? 'border-t-2 border-muted' : ''}`}
            >
              <td className="py-[11px] pl-3">{index + 1}</td>
              <th scope="row" className="py-[11px] text-left font-medium break-words">
                <span className="block border-l-4 pl-2" style={{ borderColor: row.team.color }}>
                  {row.team.name}
                </span>
              </th>
              <td>{row.played}</td>
              <td>{row.won}</td>
              <td>{row.drawn}</td>
              <td>{row.lost}</td>
              <td>{row.goalDifference}</td>
              <td className="pr-3 font-bold text-accent">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
