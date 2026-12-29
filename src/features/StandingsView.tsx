import { useState } from 'react';
import type { GroupStandings } from '../core/standings';
import { Segments } from './Segments';
import { StandingsTable } from './StandingsTable';
import { ViewTitle } from './ViewTitle';

const groupName = (group: string | null) => (group ? `Grupo ${group}` : 'Sin grupo');

export function StandingsView({ groups }: { groups: GroupStandings[] }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const selected = groups.find((item) => item.group === chosen) ?? groups[0];
  const hasGroup = selected.group !== null;

  return (
    <div className="flex flex-col gap-3">
      {groups.length > 1 && (
        <Segments
          label="Grupo"
          options={groups.map(({ group }) => ({ id: group ?? '', name: groupName(group) }))}
          selected={selected.group ?? ''}
          onSelect={(id) => setChosen(id || null)}
        />
      )}

      <ViewTitle title="Tabla de posiciones" detail="FASE DE GRUPOS" />

      <StandingsTable
        caption={`Posiciones, ${groupName(selected.group)}`}
        standings={selected.standings}
        showCups={hasGroup}
      />

      {hasGroup ? (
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
