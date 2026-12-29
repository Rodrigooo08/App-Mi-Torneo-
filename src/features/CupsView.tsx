import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { getBracket, getWinner } from '../core/cups';
import { getPhaseName, type FixtureMatch } from '../core/fixture';
import type { Cup, Team } from '../core/standings';
import { CupMatch } from './CupMatch';
import { formatField } from './matchLabels';
import { MatchRow } from './MatchRow';
import { Segments } from './Segments';
import { ViewTitle } from './ViewTitle';

const CUPS = [
  { id: 'gold', name: getPhaseName('gold') },
  { id: 'silver', name: getPhaseName('silver') },
] as const;

const INTRO: Record<Cup, string> = {
  gold: 'La juegan el 1° y el 2° de cada grupo.',
  silver: 'La juegan el 3° y el 4° de cada grupo.',
};

const CUP_STYLES: Record<Cup, string> = {
  gold: 'border-gold bg-gold-tint text-gold-ink',
  silver: 'border-silver bg-silver-tint text-silver-ink',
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

      <ViewTitle title={getPhaseName(cup)} detail={categoryName} />

      {champion ? (
        <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-card ${CUP_STYLES[cup]}`}>
          <Trophy aria-hidden="true" className="size-9 shrink-0" />
          <div className="min-w-0 font-display">
            <p className="text-sm font-bold tracking-wider">EQUIPO CAMPEÓN</p>
            <p className="text-2xl leading-7 font-extrabold break-words text-ink">{champion.name}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-soft">{INTRO[cup]} Si hay empate, se define por penales.</p>
      )}

      {[...semifinals, final, placement].map((slot) => (
        <CupMatch key={slot.id} slot={slot} cup={cup} teams={teams} />
      ))}

      {others.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="border-l-4 border-brand pl-2 font-display text-lg leading-5 font-bold tracking-wide uppercase">Otros partidos</h3>
          <ul className="flex flex-col gap-2.5">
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
