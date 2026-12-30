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
    <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <table className="w-full table-fixed border-collapse text-left text-sm font-medium text-soft">
        <caption className="sr-only">Tarjetas {name} por jugador</caption>
        <thead className="bg-header font-display text-sm font-bold tracking-wide text-white">
          <tr>
            <th scope="col" className="py-2.5 pl-3">Jugador</th>
            <th scope="col" className="w-[38%] pl-2">Equipo</th>
            <th scope="col" className="w-[68px] pr-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ player, team, total }) => (
            <tr key={player.id} className="motion-row border-t border-line">
              <th scope="row" className="py-[11px] pl-3 font-semibold break-words text-ink">
                {player.display_name}
              </th>
              <td className="py-[11px] pl-2 break-words">{team.name}</td>
              <td className="pr-3 font-display text-xl font-extrabold text-ink">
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
