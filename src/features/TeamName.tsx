import type { Team } from '../core/standings';

export function TeamName({ team }: { team: Team }) {
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full ring-1 max-[350px]:hidden ring-soft/50"
        style={{ backgroundColor: team.color }}
      />
      <span className="min-w-0 break-words">{team.name}</span>
    </span>
  );
}
