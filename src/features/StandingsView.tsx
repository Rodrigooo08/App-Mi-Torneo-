import { useState } from 'react';
import type { GroupStandings } from '../core/standings';
import { StandingsTable } from './StandingsTable';

const groupName = (group: string | null) => (group ? `Grupo ${group}` : 'Sin grupo');

export function StandingsView({ groups }: { groups: GroupStandings[] }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const selected = groups.find((item) => item.group === chosen) ?? groups[0];
  const hasGroup = selected.group !== null;

  return (
    <div className="flex flex-col gap-3">
      {groups.length > 1 && (
        <div role="group" aria-label="Grupo" className="flex gap-0.5 rounded-[10px] bg-card p-[3px]">
          {groups.map(({ group }) => (
            <button
              key={group ?? 'none'}
              type="button"
              aria-pressed={group === selected.group}
              onClick={() => setChosen(group)}
              className={`min-h-11 flex-1 rounded-[7px] text-[13px] ${
                group === selected.group ? 'bg-brand font-bold text-white' : 'font-medium text-soft'
              }`}
            >
              {groupName(group)}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-[19px] leading-[25px] font-bold">Tabla de posiciones</h2>
        <span className="text-xs font-bold tracking-wider text-muted">FASE DE GRUPOS</span>
      </div>

      <StandingsTable
        caption={`Posiciones, ${groupName(selected.group)}`}
        standings={selected.standings}
        showCups={hasGroup}
      />

      {hasGroup ? (
        <ul className="flex flex-wrap gap-2.5 text-[13px] font-medium text-soft">
          <li className="rounded-lg bg-chip px-[9px] py-[7px]">1°–2° · Copa de Oro</li>
          <li className="rounded-lg bg-chip px-[9px] py-[7px]">3°–4° · Copa de Plata</li>
        </ul>
      ) : (
        <p className="text-[13px] font-medium text-muted">Los grupos se definen en el sorteo.</p>
      )}
    </div>
  );
}
