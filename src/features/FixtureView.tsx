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
import { TitledPanel, type Tone } from './TitledPanel';

const shortDate = (date: string) => {
  const month = toDate(date).toLocaleDateString('es-AR', { month: 'short' }).slice(0, 3);
  return `${toDate(date).getDate()} ${month}`;
};

const TONES: Record<string, Tone> = { 'Grupo B': 'silver', 'Copa de Oro': 'gold', 'Copa de Plata': 'silver' };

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
            <span className="uppercase">{date ? shortDate(date) : 'Sin fecha'}</span>
            {date !== null && date === current && (
              <PulseDot className={`top-0.5 right-1 ${date === selected ? 'bg-white' : 'bg-accent'}`} />
            )}
          </Tab>
        ))}
      </TabBar>

      <div className="text-center">
        <h2 className="font-display text-lg leading-6 font-bold uppercase">
          {selected ? `${longDate(selected)} • Fecha ${dates.indexOf(selected) + 1} / ${total}` : 'Día a confirmar'}
        </h2>
        <p className="text-xs text-soft">{[...phases, onlyField].filter(Boolean).join(' · ')}</p>
      </div>

      {sections.map((section, index) => (
        <TitledPanel
          key={section.title}
          title={section.title}
          tone={TONES[section.title]}
          // Each section goes on with the stagger where the previous one left it.
          style={{ '--motion-offset': sections.slice(0, index).flatMap((item) => item.matches).length } as CSSProperties}
        >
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
        </TitledPanel>
      ))}
    </div>
  );
}
