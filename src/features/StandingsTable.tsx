import { getPhaseName } from '../core/fixture';
import { getCup, type Cup, type Standing } from '../core/standings';
import { TeamName } from './TeamName';

const COLUMNS = [
  { label: 'PJ', name: 'Partidos jugados', width: 'w-7' },
  { label: 'G', name: 'Ganados', width: 'w-6' },
  { label: 'E', name: 'Empatados', width: 'w-6' },
  { label: 'P', name: 'Perdidos', width: 'w-6' },
  { label: 'DG', name: 'Diferencia de gol', width: 'w-8' },
  { label: 'Pts', name: 'Puntos', width: 'w-12 pr-2' },
];

const ROW_STYLES: Record<Cup, string> = { gold: 'bg-gold-tint', silver: 'bg-silver-tint' };

const POSITION_STYLES: Record<Cup, string> = {
  gold: 'border-l-4 border-gold',
  silver: 'border-l-4 border-silver',
};

const BADGE_STYLES: Record<Cup, string> = {
  gold: 'bg-gold text-on-gold',
  silver: 'bg-silver text-on-silver',
};

type Props = { group: string | null; categoryName: string; standings: Standing[]; showCups: boolean };

export function StandingsTable({ group, categoryName, standings, showCups }: Props) {
  // The line that separates the two cups goes above the first silver row.
  const firstSilver = showCups ? standings.findIndex((_, index) => getCup(index + 1) === 'silver') : -1;

  return (
    <section className="panel">
      <h3 className="panel-head">
        {group ? (
          <>
            <span className="sr-only">Grupo </span>
            {group}
          </>
        ) : (
          'Sin grupo'
        )}
      </h3>
      <table className="w-full table-fixed border-collapse text-center text-sm font-medium text-soft">
        <caption className="sr-only">Posiciones, {group ? `Grupo ${group}` : 'Sin grupo'}, {categoryName}</caption>
        <thead className="font-display text-xs font-bold tracking-wide uppercase">
          <tr>
            <th scope="col" className="w-9 py-1">#</th>
            <th scope="col" className="pl-2 text-left">Equipo</th>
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
              className={`motion-row ${showCups ? ROW_STYLES[getCup(index + 1)] : ''} ${
                index === firstSilver ? 'border-t-2 border-t-silver' : 'border-t border-t-line'
              }`}
            >
              <td
                className={`py-1.5 font-display text-sm font-bold ${
                  showCups ? POSITION_STYLES[getCup(index + 1)] : ''
                }`}
              >
                <span
                  className={`inline-block size-6 rounded-md leading-6 ${showCups ? BADGE_STYLES[getCup(index + 1)] : ''}`}
                >
                  {index + 1}
                </span>
                {showCups && <span className="sr-only">, {getPhaseName(getCup(index + 1))}</span>}
              </td>
              <th scope="row" className="py-1.5 pl-2 text-left font-semibold text-ink max-[350px]:font-display max-[350px]:text-base max-[350px]:leading-5">
                <TeamName team={row.team} />
              </th>
              <td>{row.played}</td>
              <td>{row.won}</td>
              <td>{row.drawn}</td>
              <td>{row.lost}</td>
              <td>{row.goalDifference}</td>
              <td className="pr-2">
                <span className="points-pill">{row.points}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
