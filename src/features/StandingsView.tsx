import type { GroupStandings } from '../core/standings';
import { StandingsTable } from './StandingsTable';
import { ViewTitle } from './ViewTitle';

type Props = { categoryName: string; groups: GroupStandings[] };

export function StandingsView({ categoryName, groups }: Props) {
  const hasGroups = groups.some(({ group }) => group !== null);

  return (
    <div className="flex flex-col gap-2.5">
      <ViewTitle title="Tabla de posiciones" detail={categoryName} />

      {groups.map(({ group, standings }) => (
        <StandingsTable
          key={group ?? ''}
          group={group}
          categoryName={categoryName}
          standings={standings}
          showCups={group !== null}
        />
      ))}

      {!hasGroups && <p className="px-1 text-xs text-soft">Los grupos se definen en el sorteo.</p>}
    </div>
  );
}
