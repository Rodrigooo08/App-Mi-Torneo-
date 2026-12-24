import { describe, expect, it } from 'vitest';
import { computeStandings, type Match, type Team } from './standings';

const team = (id: string, draw_order?: number): Team => ({
  id, name: id, category_id: 'm1', color: '#000000', draw_order,
});

const match = (home_id: string, away_id: string, home_goals: number, away_goals: number): Match => ({
  id: `${home_id}-${away_id}`, category_id: 'm1', phase: 'league', status: 'finished',
  home_id, away_id, home_goals, away_goals,
});

const order = (teams: Team[], matches: Match[]) =>
  computeStandings(teams, matches).map((row) => row.team.id);

describe('computeStandings', () => {
  it('counts points and goals', () => {
    const [first] = computeStandings([team('a'), team('b')], [match('a', 'b', 3, 1)]);
    expect(first).toMatchObject({ played: 1, won: 1, points: 3, goalDifference: 2 });
  });

  it('ignores matches that have not finished', () => {
    const pending = { ...match('a', 'b', 3, 1), status: 'scheduled' };
    expect(computeStandings([team('a'), team('b')], [pending])[0].played).toBe(0);
  });

  it('uses head-to-head when points and goals are equal', () => {
    const teams = [team('a'), team('b'), team('c'), team('d')];
    const matches = [match('b', 'a', 1, 0), match('a', 'c', 1, 0), match('d', 'b', 1, 0)];
    expect(order(teams, matches).indexOf('b')).toBeLessThan(order(teams, matches).indexOf('a'));
  });

  it('uses the draw order as the last criterion', () => {
    expect(order([team('a', 2), team('b', 1)], [match('a', 'b', 1, 1)])).toEqual(['b', 'a']);
  });
});
