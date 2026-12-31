import { BarChart3, CalendarDays } from 'lucide-react';
import type { Scorer } from '../core/scorers';
import { EmptyState } from './EmptyState';
import { longDate } from './formatDate';
import { ViewTitle } from './ViewTitle';

type Props = { categoryName: string; scorers: Scorer[]; firstDate: string | null; onShowFixture: () => void };

export function ScorersView({ categoryName, scorers, firstDate, onShowFixture }: Props) {
  return (
    <div className="flex flex-col gap-2.5">
      <ViewTitle title="Tabla de goleadores" detail={categoryName} />

      {scorers.length > 0 ? (
        <ScorersTable categoryName={categoryName} scorers={scorers} />
      ) : (
        <EmptyState
          icon={BarChart3}
          title="Sin goles registrados"
          text="El ranking se actualizará cuando se carguen las planillas de los primeros partidos."
          action={{ label: 'Ver fixture', onClick: onShowFixture }}
        />
      )}

      {scorers.length === 0 && firstDate && (
        <div className="panel px-3 py-2.5">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <CalendarDays aria-hidden="true" className="size-4 text-accent" />
            Primera fecha · {longDate(firstDate)}
          </p>
          <p className="mt-1 text-xs text-soft">
            Los partidos se juegan en dos tiempos de 20 minutos. Consultá los cruces y horarios en Fixture.
          </p>
        </div>
      )}
    </div>
  );
}

function ScorersTable({ categoryName, scorers }: Pick<Props, 'categoryName' | 'scorers'>) {
  return (
    <div className="panel">
      <table className="w-full table-fixed border-collapse text-left text-sm font-medium text-soft">
        <caption className="sr-only">Goleadores, {categoryName}</caption>
        <thead className="table-head">
          <tr>
            <th scope="col" className="w-9 py-1.5 pl-3">#</th>
            <th scope="col">Jugador</th>
            <th scope="col" className="w-[34%] px-2">Equipo</th>
            <th scope="col" className="w-16 pr-2 text-center">Goles</th>
          </tr>
        </thead>
        <tbody>
          {scorers.map(({ player, team, goals, position }) => (
            <tr key={player.id} className="motion-row border-t border-line">
              <td className="py-1.5 pl-3 font-display text-base font-bold">{position}</td>
              <th scope="row" className="py-1.5 font-semibold break-words text-ink">{player.display_name}</th>
              <td className="px-2 py-1.5 break-words">{team.name}</td>
              <td className="pr-2 text-center"><span className="points-pill">{goals}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
