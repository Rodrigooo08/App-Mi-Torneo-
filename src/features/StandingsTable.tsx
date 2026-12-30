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

const ROW_STYLES: Record<Cup, string> = { gold: 'bg-gold-tint', silver: 'bg-silver-tint' };

const POSITION_STYLES: Record<Cup, string> = {
  gold: 'shadow-[inset_5px_0_0_var(--color-gold)] text-gold-ink',
  silver: 'shadow-[inset_5px_0_0_var(--color-silver)] text-silver-ink',
};

type Props = { title: string; categoryName: string; standings: Standing[]; showCups: boolean };

export function StandingsTable({ title, categoryName, standings, showCups }: Props) {
  // The line that separates the two cups goes above the first silver row.
  const firstSilver = showCups ? standings.findIndex((_, index) => getCup(index + 1) === 'silver') : -1;

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <div className="flex items-center gap-2 px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl leading-7 font-extrabold uppercase">{title}</h2>
          <p className="text-sm text-soft">Tabla de posiciones</p>
        </div>
        <span className="rounded-lg bg-tint px-2.5 py-1 font-display text-sm font-bold tracking-wide text-accent uppercase">
          {categoryName}
        </span>
      </div>
      <table className="w-full table-fixed border-collapse text-center text-sm font-medium text-soft">
        <caption className="sr-only">Posiciones, {title}, {categoryName}</caption>
        <thead className="border-t border-line font-display text-sm font-bold tracking-wide uppercase">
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
              className={`motion-row ${showCups ? ROW_STYLES[getCup(index + 1)] : ''} ${
                index === firstSilver ? 'border-t-2 border-t-silver' : 'border-t border-t-line'
              }`}
            >
              <td
                className={`py-3 pl-[5px] font-display text-lg font-bold ${
                  showCups ? POSITION_STYLES[getCup(index + 1)] : ''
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
              <td className="pr-3 font-display text-xl font-extrabold text-ink">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
