import { getPhaseName } from '../core/fixture';
import { getCup, type Cup, type Standing } from '../core/standings';
import { TeamBadge } from './TeamBadge';

const COLUMNS = [
  { label: 'PJ', name: 'Partidos jugados', width: 'w-7' },
  { label: 'G', name: 'Ganados', width: 'w-6' },
  { label: 'E', name: 'Empatados', width: 'w-6' },
  { label: 'P', name: 'Perdidos', width: 'w-6' },
  { label: 'DG', name: 'Diferencia de gol', width: 'w-8' },
  { label: 'Pts', name: 'Puntos', width: 'w-11' },
];

const CUP_STYLES: Record<Cup, string> = {
  gold: 'bg-gold-fill text-white',
  silver: 'bg-silver-fill text-white',
};

const withSign = (value: number) => (value > 0 ? `+${value}` : value);

type Props = { title: string; categoryName: string; standings: Standing[]; showCups: boolean };

export function StandingsTable({ title, categoryName, standings, showCups }: Props) {
  return (
    <section>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        <h3 className="title-pill bg-brand">{title}</h3>
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>
      <table className="w-full table-fixed border-collapse text-center font-display text-base font-semibold text-ink">
        <caption className="sr-only">Posiciones, {title}, {categoryName}</caption>
        <thead className="text-sm text-soft uppercase">
          <tr>
            <th scope="col" className="w-8 py-1.5 font-semibold">#</th>
            <th scope="col" className="pl-1.5 text-left font-semibold">Equipo</th>
            {COLUMNS.map((column) => (
              <th key={column.label} scope="col" className={`font-semibold ${column.width}`}>
                <abbr title={column.name} className="no-underline">{column.label}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {standings.map((row, index) => {
            const cupStyle = showCups ? CUP_STYLES[getCup(index + 1)] : 'bg-chip';
            return (
              <tr key={row.team.id} className="motion-row border-t border-line">
                <td className="py-2">
                  <span className={`inline-block size-5 rounded-full text-sm leading-5 font-bold ${cupStyle}`}>
                    {index + 1}
                  </span>
                  {showCups && <span className="sr-only">, {getPhaseName(getCup(index + 1))}</span>}
                </td>
                <th scope="row" className="py-2 pl-1.5 text-left font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span className="max-[350px]:hidden">
                      <TeamBadge team={row.team} size="sm" />
                    </span>
                    <span className="min-w-0 leading-5 break-words">{row.team.name}</span>
                  </span>
                </th>
                <td>{row.played}</td>
                <td>{row.won}</td>
                <td>{row.drawn}</td>
                <td>{row.lost}</td>
                <td>{withSign(row.goalDifference)}</td>
                <td>
                  <span className={`inline-block min-w-7 rounded-md px-1 text-lg leading-6 font-bold ${cupStyle}`}>
                    {row.points}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
