import type { FixtureMatch } from '../core/fixture';
import { LiveClock } from './LiveClock';
import { hasScore as checkScore, ROUND_NAMES, STATUS_NAMES } from './matchLabels';

type Props = { match: FixtureMatch; home?: string; away?: string; field: string };

export function MatchRow({ match, home = 'A definir', away = 'A definir', field }: Props) {
  const hasScore = checkScore(match);
  const hasPenalties = hasScore && match.home_penalties !== null && match.away_penalties !== null;
  const isLive = match.status === 'live';
  const roundName = match.phase === 'league' ? '' : (ROUND_NAMES[match.round] ?? match.round);
  const details = [
    roundName,
    !isLive && STATUS_NAMES[match.status],
    hasScore && match.time,
    field,
  ].filter(Boolean);

  return (
    <li className="flex items-center gap-2 px-3 py-[9px]">
      <div className="min-w-0 flex-1">
        <p className="font-semibold break-words">
          {home} <span className="font-normal text-soft">vs</span> {away}
        </p>
        <p className="mt-0.5 text-xs font-medium text-muted">{details.join(' · ')}</p>
        {isLive && (
          <p className="mt-1.5">
            <LiveClock startedAt={match.started_at} />
          </p>
        )}
      </div>
      <div className="shrink-0 text-right font-bold text-accent">
        {hasScore ? (
          <p className="text-lg whitespace-nowrap">
            {match.home_goals} - {match.away_goals}
          </p>
        ) : (
          <p>{match.time ?? 'A confirmar'}</p>
        )}
        {hasPenalties && (
          <p className="text-xs whitespace-nowrap">
            Penales {match.home_penalties} - {match.away_penalties}
          </p>
        )}
      </div>
    </li>
  );
}
