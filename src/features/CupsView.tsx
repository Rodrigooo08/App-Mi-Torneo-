import { useState } from 'react';
import { getBracket, getWinner } from '../core/cups';
import { getPhaseName, type FixtureMatch } from '../core/fixture';
import type { Cup, Team } from '../core/standings';
import { CupMatch } from './CupMatch';
import { formatField } from './matchLabels';
import { MatchRow } from './MatchRow';
import { Segments } from './Segments';

const CUPS = [
  { id: 'gold', name: getPhaseName('gold') },
  { id: 'silver', name: getPhaseName('silver') },
] as const;

const INTRO: Record<Cup, string> = {
  gold: 'La juegan el 1° y el 2° de cada grupo.',
  silver: 'La juegan el 3° y el 4° de cada grupo.',
};

type Props = { categoryName: string; matches: FixtureMatch[]; teams: Map<string, Team> };

export function CupsView({ categoryName, matches, teams }: Props) {
  const [cup, setCup] = useState<Cup>('gold');
  const { semifinals, final, placement, others } = getBracket(cup, matches, teams);
  const winner = final.match && getWinner(final.match);
  const champion = final.match && winner ? teams.get(final.match[`${winner}_id`]) : undefined;

  return (
    <div className="flex flex-col gap-3">
      <Segments label="Copa" options={CUPS} selected={cup} onSelect={setCup} />

      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-[19px] leading-[25px] font-bold">{getPhaseName(cup)}</h2>
        <span className="text-xs font-bold tracking-wider text-muted uppercase">{categoryName}</span>
      </div>

      {champion ? (
        <div className="rounded-xl bg-accent px-3.5 py-3 text-on-accent">
          <p className="text-xs font-bold tracking-wider">EQUIPO CAMPEÓN</p>
          <p className="text-xl font-bold break-words">{champion.name}</p>
        </div>
      ) : (
        <p className="text-sm text-soft">{INTRO[cup]} Si hay empate, se define por penales.</p>
      )}

      {[...semifinals, final, placement].map((slot) => (
        <CupMatch key={slot.id} slot={slot} teams={teams} />
      ))}

      {others.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-line bg-card">
          <h3 className="bg-brand px-3 py-[7px] text-xs font-bold tracking-wider uppercase">Otros partidos</h3>
          <ul>
            {others.map((match) => (
              <MatchRow
                key={match.id}
                match={match}
                home={teams.get(match.home_id)?.name}
                away={teams.get(match.away_id)?.name}
                field={formatField(match.field)}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
