import { useState } from 'react';
import { getDates, getPhaseName, getSections, pickDate, type FixtureMatch } from '../core/fixture';
import type { Team } from '../core/standings';
import { MatchRow } from './MatchRow';
import { Tab } from './Tab';

const toDate = (date: string) => new Date(`${date}T00:00:00`);

const shortDate = (date: string) => {
  const month = toDate(date).toLocaleDateString('es-AR', { month: 'short' }).slice(0, 3);
  return `${toDate(date).getDate()} ${month}`;
};

const longDate = (date: string) => {
  const text = toDate(date)
    .toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
    .replace(',', '');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const formatField = (field: string) => (/^\d+$/.test(field) ? `Cancha ${field}` : field);

const today = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

type Props = { matches: FixtureMatch[]; teams: Map<string, Team> };

export function FixtureView({ matches, teams }: Props) {
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);

  if (matches.length === 0) {
    return (
      <div className="rounded-[14px] border border-line bg-card px-3.5 py-3">
        <p className="font-semibold">Todavía no hay partidos cargados</p>
        <p className="mt-1 text-sm text-soft">Cuando esté el sorteo vas a ver acá los días, horarios y canchas.</p>
      </div>
    );
  }

  const dates = getDates(matches);
  const selected = chosen !== undefined && dates.includes(chosen) ? chosen : pickDate(dates, today());
  const dayMatches = matches.filter((match) => match.date === selected);
  const sections = getSections(dayMatches, teams);
  const phases = [...new Set(dayMatches.map((match) => getPhaseName(match.phase)))];
  const fields = [...new Set(dayMatches.map((match) => formatField(match.field)))];
  const onlyField = fields.length === 1 ? fields[0] : '';
  const total = dates.filter((date) => date !== null).length;

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Fechas del torneo" className="flex gap-[5px] overflow-x-auto">
        {dates.map((date) => (
          <Tab key={date ?? 'none'} grow selected={date === selected} onClick={() => setChosen(date)}>
            {date ? shortDate(date) : 'Sin fecha'}
          </Tab>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-[19px] leading-[25px] font-bold">
          {selected ? longDate(selected) : 'Día a confirmar'}
        </h2>
        {selected && (
          <span className="text-xs font-bold tracking-wider text-muted">
            FECHA {dates.indexOf(selected) + 1} / {total}
          </span>
        )}
      </div>

      <p className="text-sm text-soft">{[...phases, onlyField].filter(Boolean).join(' · ')}</p>

      {sections.map((section) => (
        <section key={section.title} className="overflow-hidden rounded-xl border border-line bg-card">
          <h3 className="bg-brand px-3 py-[7px] text-xs font-bold tracking-wider uppercase">{section.title}</h3>
          <ul>
            {section.matches.map((match) => (
              <MatchRow
                key={match.id}
                match={match}
                home={teams.get(match.home_id)?.name}
                away={teams.get(match.away_id)?.name}
                field={onlyField ? '' : formatField(match.field)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
