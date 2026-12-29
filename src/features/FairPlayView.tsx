import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { computeFairPlay, countPlayerCards, type Card, type CardType } from '../core/fairPlay';
import type { Player } from '../core/players';
import type { Match, Team } from '../core/standings';
import { CardList } from './CardList';
import { FairPlayTable } from './FairPlayTable';
import { Segments } from './Segments';
import { ViewTitle } from './ViewTitle';

const SECTIONS = [
  { id: 'table', name: 'Juego limpio' },
  { id: 'cards', name: 'Tarjetas' },
] as const;

const CARD_TYPES = [
  { id: 'yellow', name: 'Amarillas' },
  { id: 'red', name: 'Rojas' },
] as const;

type Props = {
  categoryName: string;
  teams: Team[];
  matches: Match[];
  players: Player[];
  cards: Card[] | null;
  onShowFixture: () => void;
};

export function FairPlayView({ categoryName, teams, matches, players, cards, onShowFixture }: Props) {
  const [section, setSection] = useState<(typeof SECTIONS)[number]['id']>('table');
  const [type, setType] = useState<CardType>('yellow');
  // A card belongs to a team through its player, so both sheets are needed.
  const hasCards = cards !== null && players.length > 0;
  const isTable = section === 'table';

  return (
    <div className="flex flex-col gap-3">
      <Segments label="Sección" options={SECTIONS} selected={section} onSelect={setSection} />

      <ViewTitle title={isTable ? 'Tabla de juego limpio' : 'Registro de tarjetas'} detail={categoryName} />

      {isTable ? (
        <>
          <FairPlayTable rows={computeFairPlay(teams, matches, players, cards ?? [])} hasCards={hasCards} />
          <p className="text-sm text-soft">
            Amarilla (TA): 1 punto. Roja (TR): 3 puntos. Va primero el equipo con menos puntos.
          </p>
          <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-card px-4 py-3.5 shadow-card">
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="size-5 text-accent" />
              <h3 className="font-display text-lg leading-6 font-bold">El respeto también se juega</h3>
            </div>
            <p className="text-sm text-soft">
              Cero tolerancia a la violencia y la discriminación, también de las familias.
            </p>
          </div>
        </>
      ) : (
        <>
          <Segments label="Tipo de tarjeta" options={CARD_TYPES} selected={type} onSelect={setType} />
          <CardList
            type={type}
            rows={countPlayerCards(teams, players, cards ?? [], type)}
            hasCards={hasCards}
            onShowFixture={onShowFixture}
          />
        </>
      )}
    </div>
  );
}
