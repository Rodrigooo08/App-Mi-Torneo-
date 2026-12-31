import type { FixtureMatch } from '../core/fixture';
import type { Team } from '../core/standings';
import { LiveClock } from './LiveClock';
import { hasScore as checkScore, ROUND_NAMES, STATUS_NAMES } from './matchLabels';
import { TeamBadge } from './TeamBadge';

type Props = { match: FixtureMatch; home?: Team; away?: Team; field: string };

export function MatchRow({ match, home, away, field }: Props) {
  const hasScore = checkScore(match);
  const hasPenalties = hasScore && match.home_penalties !== null && match.away_penalties !== null;
  const isLive = match.status === 'live';
  const roundName = match.phase === 'league' ? '' : (ROUND_NAMES[match.round] ?? match.round);
  const time = match.time ?? 'A confirmar';

  return (
    <li className={`motion-card px-2 py-1.5 text-center ${isLive ? 'bg-tint' : 'bg-card'}`}>
      {roundName && <p className="text-xs font-semibold text-accent">{roundName}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)_--spacing(20)_minmax(0,1fr)] items-center gap-1.5">
        <div className="flex items-center justify-end gap-1.5 text-right">
          <span className="min-w-0 text-sm leading-4 font-semibold break-words hyphens-auto [hyphenate-limit-chars:10] max-[350px]:font-display">{home?.name ?? 'A definir'}</span>
          <TeamBadge team={home} />
        </div>
        <div className="text-xs leading-4 font-medium text-soft">
          {field && <p>{field}</p>}
          {hasScore ? (
            <>
              <p className="font-display text-2xl leading-6 font-extrabold whitespace-nowrap text-ink">
                {match.home_goals} - {match.away_goals}
              </p>
              {hasPenalties && (
                <p className="font-display font-bold whitespace-nowrap">
                  Penales {match.home_penalties} - {match.away_penalties}
                </p>
              )}
              <p className="font-display text-sm leading-4 font-bold">{time}</p>
            </>
          ) : (
            <p className={`font-display font-bold text-ink ${match.time ? 'text-xl leading-5' : 'text-sm leading-5'}`}>
              {time}
            </p>
          )}
          {!isLive && STATUS_NAMES[match.status] && (
            <p className="mt-0.5 inline-block rounded-full bg-silver-fill px-2 font-display text-2xs leading-4 font-semibold tracking-wide text-white uppercase">
              {STATUS_NAMES[match.status]}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-left">
          <TeamBadge team={away} />
          <span className="min-w-0 text-sm leading-4 font-semibold break-words hyphens-auto [hyphenate-limit-chars:10] max-[350px]:font-display">{away?.name ?? 'A definir'}</span>
        </div>
      </div>
      {isLive && (
        <p className="mt-1">
          <LiveClock startedAt={match.started_at} />
        </p>
      )}
    </li>
  );
}
