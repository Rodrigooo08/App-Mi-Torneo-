import { describe, expect, it } from 'vitest';
import { getBracket, getWinner } from './cups';
import type { FixtureMatch } from './fixture';
import type { Team } from './standings';

const match = (id: string, changes: Partial<FixtureMatch> = {}): FixtureMatch => ({
  id, category_id: 'm1', phase: 'gold', status: 'scheduled', home_id: '', away_id: '',
  home_goals: null, away_goals: null, home_penalties: null, away_penalties: null,
  round: 'semifinal', date: '2027-01-29', time: '09:00', field: '1', ...changes,
});

const teams = new Map<string, Team>(
  ['a1', 'a2', 'b1', 'b2'].map((id) => [
    id, { id, name: id, category_id: 'm1', color: '#000000', group: id[0].toUpperCase() },
  ]),
);

const played = (home: number, away: number, changes: Partial<FixtureMatch> = {}) =>
  match('1', { status: 'finished', home_goals: home, away_goals: away, ...changes });

describe('getWinner', () => {
  it('uses the goals, also in a walkover', () => {
    expect(getWinner(played(2, 1))).toBe('home');
    expect(getWinner(played(0, 2, { status: 'walkover' }))).toBe('away');
  });

  it('uses the penalties only after a tie', () => {
    expect(getWinner(played(1, 1, { home_penalties: 3, away_penalties: 4 }))).toBe('away');
    expect(getWinner(played(2, 1, { home_penalties: 3, away_penalties: 4 }))).toBe('home');
  });

  it('has no winner while the match is open or the tie is not resolved', () => {
    expect(getWinner(match('1'))).toBeNull();
    expect(getWinner(played(1, 0, { status: 'suspended' }))).toBeNull();
    expect(getWinner(played(1, 1))).toBeNull();
    expect(getWinner(played(1, 1, { home_penalties: 3, away_penalties: 3 }))).toBeNull();
  });
});

describe('getBracket', () => {
  const ids = (matches: FixtureMatch[]) =>
    getBracket('gold', matches, teams).semifinals.map((slot) => slot.match?.id ?? null);

  it('shows the crosses of each cup before the matches are loaded', () => {
    const names = (cup: 'gold' | 'silver') =>
      getBracket(cup, [], teams).semifinals.map((slot) => `${slot.home} - ${slot.away}`);
    expect(names('gold')).toEqual(['1° Grupo A - 2° Grupo B', '1° Grupo B - 2° Grupo A']);
    expect(names('silver')).toEqual(['3° Grupo A - 4° Grupo B', '3° Grupo B - 4° Grupo A']);
  });

  it('puts each semifinal in its place, whatever the time', () => {
    const first = match('1', { home_id: 'a1', away_id: 'b2', time: '10:00' });
    const second = match('2', { home_id: 'b1', away_id: 'a2' });
    expect(ids([second, first])).toEqual(['1', '2']);
    expect(ids([second])).toEqual([null, '2']);
  });

  it('keeps both semifinals when the teams are missing or in the other order', () => {
    expect(ids([match('2', { time: '10:00' }), match('1')])).toEqual(['1', '2']);
    expect(ids([match('1', { home_id: 'a1' }), match('2', { home_id: 'a2', time: '10:00' })])).toEqual(['1', '2']);
  });

  it('takes the final and the placement match of its own cup', () => {
    const matches = [
      match('gold-final', { round: 'final' }),
      match('third', { round: 'third_place' }),
      match('silver-final', { phase: 'silver', round: 'final' }),
      match('seventh', { phase: 'silver', round: 'seventh_place' }),
    ];
    const gold = getBracket('gold', matches, teams);
    const silver = getBracket('silver', matches, teams);
    expect([gold.final.match?.id, gold.placement.match?.id]).toEqual(['gold-final', 'third']);
    expect([silver.final.match?.id, silver.placement.match?.id]).toEqual(['silver-final', 'seventh']);
  });

  it('keeps repeated matches and unknown rounds apart', () => {
    const matches = [match('1'), match('2'), match('3'), match('4', { round: 'semi' }), match('5', { phase: 'league' })];
    expect(getBracket('gold', matches, teams).others.map((item) => item.id)).toEqual(['3', '4']);
  });
});
