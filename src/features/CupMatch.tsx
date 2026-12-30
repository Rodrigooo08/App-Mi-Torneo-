import { getWinner, type CupSlot, type Side } from '../core/cups';
import type { Cup, Team } from '../core/standings';
import { longDate } from './formatDate';
import { LiveClock } from './LiveClock';
import { formatField, hasScore, STATUS_NAMES } from './matchLabels';
import { TeamName } from './TeamName';

const TITLE_STYLES: Record<Cup, string> = {
  gold: 'border-gold bg-gold-tint text-gold-ink',
  silver: 'border-silver bg-silver-tint text-silver-ink',
};

type Props = { slot: CupSlot; cup: Cup; teams: Map<string, Team> };

export function CupMatch({ slot, cup, teams }: Props) {
  const { match } = slot;
  const winner = match && getWinner(match);
  const withScore = match !== null && hasScore(match);
  const withPenalties = withScore && match.home_penalties !== null && match.away_penalties !== null;
  const details = match
    ? [match.date ? longDate(match.date) : 'Día a confirmar', match.time, match.field && formatField(match.field)]
    : ['Día y hora a confirmar'];

  const renderSide = (side: Side) => {
    const team = match ? teams.get(match[`${side}_id`]) : undefined;
    const isWinner = winner === side;
    return (
      <li className="flex min-h-9 items-center gap-2">
        <span
          className={`min-w-0 flex-1 break-words ${
            team ? (isWinner ? 'font-semibold' : 'font-medium text-soft') : 'text-sm text-soft'
          }`}
        >
          {team ? <TeamName team={team} /> : slot[side]}
        </span>
        {isWinner && <span className="rounded-full bg-tint px-2 py-0.5 text-xs font-semibold text-accent">Ganó</span>}
        {withScore && (
          <span className={`shrink-0 text-right font-display font-bold whitespace-nowrap ${isWinner ? 'text-accent' : 'text-soft'}`}>
            <span className="text-2xl">{match[`${side}_goals`]}</span>
            {withPenalties && (
              <span className="ml-1 text-sm">
                <span className="sr-only">penales </span>({match[`${side}_penalties`]})
              </span>
            )}
          </span>
        )}
      </li>
    );
  };

  return (
    <article aria-label={slot.title} className="motion-card overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <div className={`flex items-center gap-2 border-l-[5px] px-3 py-2 ${TITLE_STYLES[cup]}`}>
        <h3 className="flex-1 font-display text-base leading-5 font-bold tracking-wide uppercase">{slot.title}</h3>
        {match?.status === 'live' ? (
          <LiveClock startedAt={match.started_at} />
        ) : (
          match && STATUS_NAMES[match.status] && <span className="text-xs font-semibold">{STATUS_NAMES[match.status]}</span>
        )}
      </div>
      <div className="flex flex-col gap-1.5 px-3 py-2.5">
        <ul className="flex flex-col gap-1">
          {renderSide('home')}
          {renderSide('away')}
        </ul>
        {withPenalties && <p className="text-xs font-medium text-soft">Entre paréntesis, los penales.</p>}
        <p className="text-xs font-medium text-soft first-letter:uppercase">{details.filter(Boolean).join(' · ')}</p>
      </div>
    </article>
  );
}
