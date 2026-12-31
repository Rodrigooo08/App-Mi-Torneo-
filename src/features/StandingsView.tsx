import type { GroupStandings } from '../core/standings';
import { StandingsTable } from './StandingsTable';

type Props = { categoryName: string; groups: GroupStandings[] };

export function StandingsView({ categoryName, groups }: Props) {
  const hasGroups = groups.some(({ group }) => group !== null);

  return (
    <div className="flex flex-col gap-2.5">
      <h2 className="sr-only">Tabla de posiciones, {categoryName}</h2>

      {groups.map(({ group, standings }) => (
        <StandingsTable
          key={group ?? ''}
          title={group ? `Grupo ${group}` : 'Sin grupo'}
          categoryName={categoryName}
          standings={standings}
          showCups={group !== null}
        />
      ))}

      {!hasGroups && <p className="px-1 text-xs text-soft">Los grupos se definen en el sorteo.</p>}
    </div>
  );
}
