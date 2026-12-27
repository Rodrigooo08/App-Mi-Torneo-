import cardIcon from '../assets/icon-card.svg';
import redCardIcon from '../assets/icon-card-red.svg';
import yellowCardIcon from '../assets/icon-card-yellow.svg';
import type { CardType, PlayerCards } from '../core/fairPlay';

const CARDS: Record<CardType, { name: string; icon: string }> = {
  yellow: { name: 'amarillas', icon: yellowCardIcon },
  red: { name: 'rojas', icon: redCardIcon },
};

type Props = { type: CardType; rows: PlayerCards[]; hasCards: boolean };

export function CardList({ type, rows, hasCards }: Props) {
  const { name, icon } = CARDS[type];

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-[9px] rounded-[14px] border border-line bg-card px-[22px] py-7 text-center">
        <span className="rounded-[13px] bg-brand p-[11px]">
          <img src={cardIcon} alt="" />
        </span>
        <p className="text-[19px] leading-[25px] font-bold">
          {hasCards ? `Sin ${name} registradas` : 'Tarjetas no disponibles por ahora'}
        </p>
        <p className="text-sm text-soft">
          El listado se completa con las tarjetas informadas en las planillas de partido.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <table className="w-full table-fixed border-collapse text-left text-sm font-medium text-soft">
        <caption className="sr-only">Tarjetas {name} por jugador</caption>
        <thead className="bg-brand text-xs font-bold text-white">
          <tr>
            <th scope="col" className="py-2.5 pl-3">Jugador</th>
            <th scope="col" className="w-[38%] pl-2">Equipo</th>
            <th scope="col" className="w-[68px] pr-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ player, team, total }) => (
            <tr key={player.id} className="odd:bg-chip">
              <th scope="row" className="py-[11px] pl-3 font-medium break-words text-white">
                {player.display_name}
              </th>
              <td className="py-[11px] pl-2 break-words">{team.name}</td>
              <td className="pr-3 font-bold text-accent">
                <span className="flex items-center justify-end gap-1.5">
                  <img src={icon} alt="" />
                  {total}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
