import { CalendarDays } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { getDates, getPhaseName, getSections, pickDate, type FixtureMatch } from '../core/fixture';
import type { Team } from '../core/standings';
import { EmptyState } from './EmptyState';
import { longDate, toDate, today } from './formatDate';
import { formatField } from './matchLabels';
import { MatchRow } from './MatchRow';
import { PulseDot } from './PulseDot';
import { Tab, TabBar } from './Tab';
import { ViewTitle } from './ViewTitle';

const shortDate = (date: string) => {
  const month = toDate(date).toLocaleDateString('es-AR', { month: 'short' }).slice(0, 3);
  return `${toDate(date).getDate()} ${month}`;
};

type Props = { matches: FixtureMatch[]; teams: Map<string, Team>; emptyAction: { label: string; onClick: () => void } };

export function FixtureView({ matches, teams, emptyAction }: Props) {
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);

  if (matches.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Todavía no hay partidos cargados"
        text="Cuando esté el sorteo vas a ver acá los días, horarios y canchas."
        action={emptyAction}
      />
    );
  }

  const dates = getDates(matches);
  const selected = chosen !== undefined && dates.includes(chosen) ? chosen : pickDate(dates, today());
  const dayMatches = matches.filter((match) => match.date === selected);
  const sections = getSections(dayMatches, teams);
  const phases = [...new Set(dayMatches.map((match) => getPhaseName(match.phase)))];
  const fields = [...new Set(dayMatches.map((match) => formatField(match.field)))];
  const onlyField = fields.length === 1 ? fields[0] : '';
  const current = dates.find((date) => date !== null && date >= today()); // today's date or the next one
  const total = dates.filter((date) => date !== null).length;

  return (
    <div className="flex flex-col gap-2.5">
      <TabBar label="Fechas del torneo">
        {dates.map((date) => (
          <Tab key={date ?? 'none'} selected={date === selected} onClick={() => setChosen(date)}>
            {date ? shortDate(date) : 'Sin fecha'}
            {date !== null && date === current && (
              <PulseDot className={`top-1.5 right-1.5 ${date === selected ? 'bg-white' : 'bg-accent'}`} />
            )}
          </Tab>
        ))}
      </TabBar>

      <ViewTitle
        title={selected ? longDate(selected) : 'Día a confirmar'}
        detail={selected ? `FECHA ${dates.indexOf(selected) + 1} / ${total}` : undefined}
      />

      <p className="px-1 text-xs text-soft">{[...phases, onlyField].filter(Boolean).join(' · ')}</p>

      {sections.map((section, index) => (
        <section
          key={section.title}
          className="panel"
          // Each section goes on with the stagger where the previous one left it.
          style={{ '--motion-offset': sections.slice(0, index).flatMap((item) => item.matches).length } as CSSProperties}
        >
          <h3 className="panel-head">{section.title}</h3>
          <ul className="divide-y divide-line">
            {section.matches.map((match) => (
              <MatchRow
                key={match.id}
                match={match}
                home={teams.get(match.home_id)}
                away={teams.get(match.away_id)}
                field={formatField(match.field)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
