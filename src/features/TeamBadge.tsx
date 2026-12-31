import type { Team } from '../core/standings';
import { getTeamCode } from './teamCode';

const SIZES = { sm: 'size-6 text-2xs', md: 'size-8 text-xs' };

// Stands in for the crest: the team's letters inside a ring of its color.
export function TeamBadge({ team, size = 'md' }: { team?: Team; size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full border-2 border-line bg-chip font-display font-bold text-ink ring-1 ring-soft/30 ${SIZES[size]}`}
      style={{ borderColor: team?.color }}
    >
      {team ? getTeamCode(team.name) : '?'}
    </span>
  );
}
