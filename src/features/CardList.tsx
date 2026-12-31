import { RectangleVertical } from 'lucide-react';
import type { CardType, PlayerCards } from '../core/fairPlay';
import { CardIcon } from './CardIcon';
import { EmptyState } from './EmptyState';

const CARD_NAMES: Record<CardType, string> = { yellow: 'amarillas', red: 'rojas' };

type Props = { type: CardType; rows: PlayerCards[]; hasCards: boolean; onShowFixture: () => void };

export function CardList({ type, rows, hasCards, onShowFixture }: Props) {
  const name = CARD_NAMES[type];

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={RectangleVertical}
        title={hasCards ? `Sin ${name} registradas` : 'Tarjetas no disponibles por ahora'}
        text="El listado se completa con las tarjetas informadas en las planillas de partido."
        action={{ label: 'Ver fixture', onClick: onShowFixture }}
      />
    );
  }

  return (
    <div className="panel">
      <table className="w-full table-fixed border-collapse text-left text-sm font-medium text-soft">
        <caption className="sr-only">Tarjetas {name} por jugador</caption>
        <thead className="table-head">
          <tr>
            <th scope="col" className="py-1.5 pl-3">Jugador</th>
            <th scope="col" className="w-[38%] pl-2">Equipo</th>
            <th scope="col" className="w-17 pr-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ player, team, total }) => (
            <tr key={player.id} className="motion-row border-t border-line">
              <th scope="row" className="py-2 pl-3 font-semibold break-words text-ink">
                {player.display_name}
              </th>
              <td className="py-2 pl-2 break-words">{team.name}</td>
              <td className="pr-3 font-display text-lg leading-6 font-extrabold text-ink">
                <span className="flex items-center justify-end gap-1.5">
                  <CardIcon type={type} />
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
