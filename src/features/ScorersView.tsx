import ballIcon from '../assets/icon-ball.svg';
import calendarIcon from '../assets/icon-fixture.svg';
import type { Scorer } from '../core/scorers';
import { longDate } from './formatDate';

type Props = { categoryName: string; scorers: Scorer[]; firstDate: string | null };

export function ScorersView({ categoryName, scorers, firstDate }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-[19px] leading-[25px] font-bold">Tabla de goleadores</h2>
        <span className="text-xs font-bold tracking-wider text-muted uppercase">{categoryName}</span>
      </div>

      {scorers.length > 0 ? <ScorersTable categoryName={categoryName} scorers={scorers} /> : <NoGoals />}

      {scorers.length === 0 && firstDate && (
        <div className="rounded-[14px] border border-line bg-card px-3.5 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <img src={calendarIcon} alt="" className="size-[17px]" />
            Primera fecha · {longDate(firstDate)}
          </p>
          <p className="mt-[7px] text-[13px] text-soft">
            Los partidos se juegan en dos tiempos de 20 minutos. Consultá los cruces y horarios en Fixture.
          </p>
        </div>
      )}
    </div>
  );
}

function ScorersTable({ categoryName, scorers }: Omit<Props, 'firstDate'>) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <table className="w-full table-fixed border-collapse text-left text-sm font-medium text-soft">
        <caption className="sr-only">Goleadores, {categoryName}</caption>
        <thead className="bg-brand text-xs font-bold text-white">
          <tr>
            <th scope="col" className="w-[42px] py-2.5 pl-3">#</th>
            <th scope="col">Jugador</th>
            <th scope="col" className="w-[34%] px-2">Equipo</th>
            <th scope="col" className="w-[58px] pr-3 text-center">Goles</th>
          </tr>
        </thead>
        <tbody>
          {scorers.map(({ player, team, goals, position }) => (
            <tr key={player.id} className="odd:bg-chip">
              <td className="py-[11px] pl-3">{position}</td>
              <th scope="row" className="py-[11px] font-semibold break-words text-white">{player.display_name}</th>
              <td className="px-2 py-[11px] break-words">{team.name}</td>
              <td className="pr-3 text-center text-base font-bold text-accent">{goals}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NoGoals() {
  return (
    <div className="flex flex-col items-center gap-[9px] rounded-[14px] border border-line bg-card px-[22px] py-7 text-center">
      <span className="rounded-[13px] bg-brand p-[11px]">
        <img src={ballIcon} alt="" className="size-6" />
      </span>
      <p className="text-[19px] leading-[25px] font-bold">Sin goles registrados</p>
      <p className="text-sm text-soft">
        El ranking se actualizará cuando se carguen las planillas de los primeros partidos.
      </p>
    </div>
  );
}
