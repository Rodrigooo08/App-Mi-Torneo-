import { getWinner, type CupSlot, type Side } from '../core/cups';
import type { Team } from '../core/standings';
import { longDate } from './formatDate';
import { LiveClock } from './LiveClock';
import { formatField, hasScore, STATUS_NAMES } from './matchLabels';

type Props = { slot: CupSlot; teams: Map<string, Team> };

export function CupMatch({ slot, teams }: Props) {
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
          className={`min-w-0 flex-1 border-l-4 pl-2 break-words ${
            team ? (isWinner ? 'font-bold' : 'font-medium text-soft') : 'text-sm text-muted'
          }`}
          style={{ borderColor: team?.color || 'var(--color-line)' }}
        >
          {team?.name ?? slot[side]}
        </span>
        {isWinner && <span className="text-xs font-bold text-accent">Ganó</span>}
        {withScore && (
          <span className={`shrink-0 text-right whitespace-nowrap ${isWinner ? 'font-bold text-accent' : 'text-soft'}`}>
            <span className="text-lg">{match[`${side}_goals`]}</span>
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
    <article aria-label={slot.title} className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-center gap-2 bg-brand px-3 py-[7px] text-xs font-bold tracking-wider">
        <h3 className="flex-1 uppercase">{slot.title}</h3>
        {match?.status === 'live' ? (
          <LiveClock startedAt={match.started_at} />
        ) : (
          match && STATUS_NAMES[match.status] && <span className="font-medium">{STATUS_NAMES[match.status]}</span>
        )}
      </div>
      <div className="flex flex-col gap-1.5 px-3 py-2.5">
        <ul className="flex flex-col gap-1">
          {renderSide('home')}
          {renderSide('away')}
        </ul>
        {withPenalties && <p className="text-xs font-medium text-soft">Entre paréntesis, los penales.</p>}
        <p className="text-xs font-medium text-muted first-letter:uppercase">{details.filter(Boolean).join(' · ')}</p>
      </div>
    </article>
  );
}
