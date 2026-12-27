import type { FixtureMatch } from '../core/fixture';

const STATUS_NAMES: Record<string, string> = {
  scheduled: 'Programado',
  live: 'En juego',
  finished: 'Finalizado',
  walkover: 'No se presentó',
  postponed: 'Postergado',
  suspended: 'Suspendido',
};

const ROUND_NAMES: Record<string, string> = {
  semifinal: 'Semifinal',
  final: 'Final',
  third_place: 'Tercer puesto',
  seventh_place: 'Séptimo puesto',
};

const WITH_SCORE = ['finished', 'walkover', 'live'];

type Props = { match: FixtureMatch; home?: string; away?: string; field: string };

export function MatchRow({ match, home = 'A definir', away = 'A definir', field }: Props) {
  const hasScore = WITH_SCORE.includes(match.status) && match.home_goals !== null && match.away_goals !== null;
  const hasPenalties = hasScore && match.home_penalties !== null && match.away_penalties !== null;
  const roundName = match.phase === 'league' ? '' : (ROUND_NAMES[match.round] ?? match.round);
  const details = [
    roundName,
    STATUS_NAMES[match.status],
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
