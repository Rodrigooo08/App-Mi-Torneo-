import type { GroupStandings } from '../core/standings';
import { StandingsTable } from './StandingsTable';

type Props = { categoryName: string; groups: GroupStandings[] };

export function StandingsView({ categoryName, groups }: Props) {
  const hasGroups = groups.some(({ group }) => group !== null);

  return (
    <div className="flex flex-col gap-4">
      {groups.map(({ group, standings }) => (
        <StandingsTable
          key={group ?? ''}
          title={group ? `Grupo ${group}` : 'Sin grupo'}
          categoryName={categoryName}
          standings={standings}
          showCups={group !== null}
        />
      ))}

      {hasGroups ? (
        <ul className="flex flex-wrap gap-2 text-sm font-semibold">
          <li className="rounded-lg border-l-[5px] border-gold bg-gold-tint px-2.5 py-1.5 text-gold-ink">1°–2° · Copa de Oro</li>
          <li className="rounded-lg border-l-[5px] border-silver bg-silver-tint px-2.5 py-1.5 text-silver-ink">3°–4° · Copa de Plata</li>
        </ul>
      ) : (
        <p className="text-sm text-soft">Los grupos se definen en el sorteo.</p>
      )}
    </div>
  );
}
