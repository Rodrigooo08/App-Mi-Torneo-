import type { FixtureMatch } from '../core/fixture';
import { LiveClock } from './LiveClock';
import { hasScore as checkScore, ROUND_NAMES, STATUS_NAMES } from './matchLabels';

type Props = { match: FixtureMatch; home?: string; away?: string; field: string };

export function MatchRow({ match, home = 'A definir', away = 'A definir', field }: Props) {
  const hasScore = checkScore(match);
  const hasPenalties = hasScore && match.home_penalties !== null && match.away_penalties !== null;
  const isLive = match.status === 'live';
  const roundName = match.phase === 'league' ? '' : (ROUND_NAMES[match.round] ?? match.round);
  const badges = [roundName, !isLive && STATUS_NAMES[match.status], field].filter(Boolean);

  return (
    <li
      className={`motion-card flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-card ${
        isLive ? 'border-brand' : 'border-line'
      }`}
    >
      <p
        className={`flex min-h-12 w-[62px] shrink-0 items-center justify-center rounded-xl bg-tint px-1 text-center font-display font-bold text-accent ${
          match.time ? 'text-2xl' : 'text-sm leading-4'
        }`}
      >
        {match.time ?? 'A confirmar'}
      </p>
      <div className="min-w-0 flex-1">
        <p className="leading-5 font-semibold break-words">
          {home} <span className="font-normal text-soft">vs</span> {away}
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {isLive && (
            <li>
              <LiveClock startedAt={match.started_at} />
            </li>
          )}
          {badges.map((badge) => (
            <li key={String(badge)} className="rounded-full bg-chip px-2 py-0.5 text-xs font-medium text-soft">
              {badge}
            </li>
          ))}
        </ul>
      </div>
      {hasScore && (
        <div className="shrink-0 text-center font-display font-bold">
          <p className="text-[28px] leading-8 font-extrabold whitespace-nowrap">
            {match.home_goals} - {match.away_goals}
          </p>
          {hasPenalties && (
            <p className="text-sm whitespace-nowrap text-soft">
              Penales {match.home_penalties} - {match.away_penalties}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
