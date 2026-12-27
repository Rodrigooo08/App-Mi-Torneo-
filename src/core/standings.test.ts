import { describe, expect, it } from 'vitest';
import { computeGroupStandings, computeStandings, getCup, type Match, type Team } from './standings';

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

describe('computeGroupStandings', () => {
  const inGroup = (id: string, group?: string): Team => ({ ...team(id), group });
  const ids = (teams: Team[], matches: Match[] = []) =>
    computeGroupStandings(teams, matches).map(({ group, standings }) => [group, standings.map((row) => row.team.id)]);

  const teams = ['b1', 'a1', 'b2', 'a2', 'b3', 'a3', 'b4', 'a4'].map((id) => inGroup(id, id[0].toUpperCase()));

  it('builds one table of four teams per group, in order', () => {
    const matches = [match('a4', 'a1', 2, 0), match('b3', 'b1', 1, 0)];
    expect(ids(teams, matches)).toEqual([
      ['A', ['a4', 'a2', 'a3', 'a1']],
      ['B', ['b3', 'b2', 'b4', 'b1']],
    ]);
  });

  it('ignores matches between teams of different groups', () => {
    const [groupA, groupB] = computeGroupStandings(teams, [match('a1', 'b1', 5, 0)]);
    expect([...groupA.standings, ...groupB.standings].every((row) => row.played === 0)).toBe(true);
  });

  it('breaks ties inside each group', () => {
    const matches = [
      match('a2', 'a1', 1, 0), match('a1', 'a3', 1, 0), match('a4', 'a2', 1, 0),
      match('b1', 'b2', 1, 1),
    ];
    const [groupA] = computeGroupStandings(teams, matches);
    const order = groupA.standings.map((row) => row.team.id);
    expect(order.indexOf('a2')).toBeLessThan(order.indexOf('a1'));
  });

  it('keeps the teams without a group at the end', () => {
    expect(ids([inGroup('x'), inGroup('a1', 'A')])).toEqual([['A', ['a1']], [null, ['x']]]);
    expect(ids([inGroup('x'), inGroup('y')])).toEqual([[null, ['x', 'y']]]);
  });
});

describe('getCup', () => {
  it('sends the first two to gold and the other two to silver', () => {
    expect([1, 2, 3, 4].map(getCup)).toEqual(['gold', 'gold', 'silver', 'silver']);
  });
});
