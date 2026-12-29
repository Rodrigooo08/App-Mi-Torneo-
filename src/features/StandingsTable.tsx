import { getCup, type Cup, type Standing } from '../core/standings';
import { TeamName } from './TeamName';

const COLUMNS = [
  { label: 'PJ', name: 'Partidos jugados', width: 'w-7' },
  { label: 'G', name: 'Ganados', width: 'w-6' },
  { label: 'E', name: 'Empatados', width: 'w-6' },
  { label: 'P', name: 'Perdidos', width: 'w-6' },
  { label: 'DG', name: 'Diferencia de gol', width: 'w-[30px]' },
  { label: 'Pts', name: 'Puntos', width: 'w-[46px] pr-3' },
];

const CUP_STYLES: Record<Cup, string> = {
  gold: 'shadow-[inset_5px_0_0_var(--color-gold)] bg-gold-tint text-gold-ink',
  silver: 'shadow-[inset_5px_0_0_var(--color-silver)] bg-silver-tint text-silver-ink',
};

type Props = { caption: string; standings: Standing[]; showCups: boolean };

export function StandingsTable({ caption, standings, showCups }: Props) {
  // The line that separates the two cups goes above the first silver row.
  const firstSilver = showCups ? standings.findIndex((_, index) => getCup(index + 1) === 'silver') : -1;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <table className="w-full table-fixed border-collapse text-center text-sm font-medium text-soft">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-header font-display text-sm font-bold tracking-wide text-white">
          <tr>
            <th scope="col" className="w-[38px] py-2.5 pl-[5px]">#</th>
            <th scope="col" className="pl-2.5 text-left">Equipo</th>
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
              className={index === firstSilver ? 'border-t-2 border-t-silver' : 'border-t border-t-line'}
            >
              <td
                className={`py-3 pl-[5px] font-display text-lg font-bold ${
                  showCups ? CUP_STYLES[getCup(index + 1)] : ''
                }`}
              >
                {index + 1}
              </td>
              <th scope="row" className="py-3 pl-2.5 text-left font-semibold text-ink max-[350px]:font-display max-[350px]:text-base max-[350px]:leading-5">
                <TeamName team={row.team} />
              </th>
              <td>{row.played}</td>
              <td>{row.won}</td>
              <td>{row.drawn}</td>
              <td>{row.lost}</td>
              <td>{row.goalDifference}</td>
              <td className="pr-3 font-display text-xl font-extrabold text-accent">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
