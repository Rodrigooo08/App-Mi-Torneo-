import type { ReactNode } from 'react';
import { ViewTitle } from './ViewTitle';

const NUMBERS = [
  { value: 4, label: 'categorías' },
  { value: 32, label: 'equipos' },
  { value: 80, label: 'partidos' },
];

const CATEGORIES = [
  { name: 'Sub 15', detail: 'Nacidos en 2012 y 2013', time: '9 a 13 h' },
  { name: 'Sub 17', detail: 'Nacidos en 2010 y 2011', time: '15 a 19 h' },
  { name: 'Sub 19', detail: 'Nacidos en 2008 y 2009', time: '15 a 19 h' },
  { name: 'Femenino libre', detail: 'Categoría abierta', time: '9 a 13 h' },
];

const DATES = [
  { day: '8 ene', detail: 'Grupos, fecha 1' },
  { day: '15 ene', detail: 'Grupos, fecha 2' },
  { day: '22 ene', detail: 'Grupos, fecha 3' },
  { day: '29 ene', detail: 'Semifinales de Oro y de Plata' },
  { day: '5 feb', detail: 'Finales, partidos por puesto y premiación' },
];

const STAGES = [
  {
    name: 'Fase de grupos',
    detail: '2 grupos de 4 equipos por categoría, todos contra todos.',
    style: 'border-brand bg-tint text-accent',
  },
  {
    name: 'Copa de Oro',
    detail: '1° y 2° de cada grupo: semifinales, final y tercer puesto.',
    style: 'border-gold bg-gold-tint text-gold-ink',
  },
  {
    name: 'Copa de Plata',
    detail: '3° y 4° de cada grupo: semifinales, final y séptimo puesto.',
    style: 'border-silver bg-silver-tint text-silver-ink',
  },
];

export function TournamentView() {
  return (
    <div className="flex flex-col gap-3">
      <ViewTitle title="El torneo" detail="8 ene al 5 feb" />

      <ul className="grid grid-cols-3 gap-2.5">
        {NUMBERS.map(({ value, label }) => (
          <li key={label} className="rounded-2xl border border-line bg-card px-2 py-3 text-center shadow-card">
            <span className="block font-display text-5xl leading-12 font-extrabold text-accent">{value}</span>
            <span className="block text-sm font-medium text-soft">{label}</span>
          </li>
        ))}
      </ul>

      <Block title="Categorías">
        <ul className="divide-y divide-line">
          {CATEGORIES.map(({ name, detail, time }) => (
            <li key={name} className="flex items-center gap-3 px-4 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{name}</p>
                <p className="text-sm text-soft">{detail}</p>
              </div>
              <span className="rounded-lg bg-tint px-2 py-1 font-display text-base leading-5 font-bold whitespace-nowrap text-accent">
                {time}
              </span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Calendario">
        <ul className="divide-y divide-line">
          {DATES.map(({ day, detail }) => (
            <li key={day} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-16 shrink-0 rounded-lg bg-tint py-1 text-center font-display text-base leading-5 font-bold text-accent">
                {day}
              </span>
              <span className="min-w-0 flex-1 text-[15px]">{detail}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Cómo se juega">
        <div className="flex flex-col gap-2.5 p-4">
          {STAGES.map(({ name, detail, style }) => (
            <div key={name} className={`rounded-lg border-l-[5px] px-3 py-2 ${style}`}>
              <p className="font-display text-lg leading-6 font-bold">{name}</p>
              <p className="text-sm text-ink">{detail}</p>
            </div>
          ))}
          <p className="text-sm text-soft">
            Los partidos son de fútbol 7, en dos tiempos de 20 minutos. En las copas, el empate se define por penales.
          </p>
        </div>
      </Block>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <h3 className="bg-header px-4 py-2 font-display text-base leading-5 font-bold tracking-wide text-white uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}
