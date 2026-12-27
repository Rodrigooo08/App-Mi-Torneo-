import { describe, expect, it } from 'vitest';
import { getDates, getSections, parseDate, parseTime, pickDate, type FixtureMatch } from './fixture';
import type { Team } from './standings';

const match = (id: string, changes: Partial<FixtureMatch> = {}): FixtureMatch => ({
  id, category_id: 'm1', phase: 'league', status: 'scheduled', home_id: 'a', away_id: 'b',
  home_goals: null, away_goals: null, home_penalties: null, away_penalties: null,
  round: '1', date: '2027-01-08', time: '09:00', field: '1', ...changes,
});

const team = (id: string, group?: string): [string, Team] => [
  id, { id, name: id, category_id: 'm1', color: '#000000', group },
];

describe('parseDate', () => {
  it('reads ISO and day-first dates', () => {
    expect(parseDate('2027-01-08')).toBe('2027-01-08');
    expect(parseDate('8/1/2027')).toBe('2027-01-08');
  });

  it('rejects empty and impossible dates', () => {
    expect(parseDate('')).toBeNull();
    expect(parseDate(undefined)).toBeNull();
    expect(parseDate('31/2/2027')).toBeNull();
  });
});

describe('parseTime', () => {
  it('normalizes the time formats', () => {
    expect(parseTime('9:00')).toBe('09:00');
    expect(parseTime('15:00:00')).toBe('15:00');
    expect(parseTime('3:00 p. m.')).toBe('15:00');
    expect(parseTime('12:00 AM')).toBe('00:00');
  });

  it('rejects other text', () => {
    expect(parseTime('a confirmar')).toBeNull();
    expect(parseTime('25:00')).toBeNull();
  });
});

describe('dates', () => {
  it('sorts the dates and leaves matches without a date at the end', () => {
    const matches = [match('1', { date: null }), match('2', { date: '2027-02-05' }), match('3'), match('4')];
    expect(getDates(matches)).toEqual(['2027-01-08', '2027-02-05', null]);
  });

  it('opens on today, then the next date, then the last one', () => {
    const dates = ['2027-01-08', '2027-01-15', null];
    expect(pickDate(dates, '2027-01-08')).toBe('2027-01-08');
    expect(pickDate(dates, '2027-01-09')).toBe('2027-01-15');
    expect(pickDate(dates, '2027-03-01')).toBe('2027-01-15');
    expect(pickDate([null], '2027-01-08')).toBeNull();
  });
});

describe('getSections', () => {
  it('splits the first phase by group and sorts by time', () => {
    const teams = new Map([team('a', 'A'), team('b', 'B')]);
    const matches = [
      match('1', { home_id: 'b' }),
      match('2', { time: '10:00' }),
      match('3', { time: null }),
      match('4'),
    ];
    const sections = getSections(matches, teams);
    expect(sections.map((section) => section.title)).toEqual(['Grupo A', 'Grupo B']);
    expect(sections[0].matches.map((item) => item.id)).toEqual(['4', '2', '3']);
  });

  it('uses the phase when there are no groups, with Oro before Plata', () => {
    const matches = [match('1', { phase: 'silver' }), match('2', { phase: 'gold' }), match('3')];
    expect(getSections(matches, new Map()).map((section) => section.title)).toEqual([
      'Fase de grupos', 'Copa de Oro', 'Copa de Plata',
    ]);
  });
});
