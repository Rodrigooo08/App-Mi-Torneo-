import { describe, expect, it } from 'vitest';
import type { Player } from './players';
import { computeScorers, parseOwnGoal, type Goal } from './scorers';
import type { Team } from './standings';

const team = (id: string): Team => ({ id, name: id, category_id: 'm1', color: '#000000' });
const player = (id: string, team_id: string, display_name = id): Player => ({ id, team_id, display_name });
const goals = (player_id: string, count: number, own_goal = false): Goal[] =>
  Array.from({ length: count }, () => ({ player_id, own_goal }));

const teams = [team('a'), team('b')];
const players = [player('a1', 'a', 'Zoe P.'), player('a2', 'a', 'Ana G.'), player('b1', 'b', 'Luz M.')];

const summary = (list: Goal[]) =>
  computeScorers(teams, players, list).map((row) => [row.position, row.player.id, row.team.id, row.goals]);

describe('computeScorers', () => {
  it('adds the goals of each player and sorts from most to least', () => {
    expect(summary([...goals('b1', 1), ...goals('a1', 2), ...goals('b1', 2)])).toEqual([
      [1, 'b1', 'b', 3],
      [2, 'a1', 'a', 2],
    ]);
  });

  it('does not count own goals', () => {
    expect(summary([...goals('a1', 1), ...goals('a1', 2, true), ...goals('b1', 1, true)])).toEqual([
      [1, 'a1', 'a', 1],
    ]);
  });

  it('shares the position on equal goals, by name, and skips the next one', () => {
    expect(summary([...goals('a1', 2), ...goals('a2', 2), ...goals('b1', 1)])).toEqual([
      [1, 'a2', 'a', 2],
      [1, 'a1', 'a', 2],
      [3, 'b1', 'b', 1],
    ]);
  });

  it('keeps players with the same short name apart', () => {
    const namesakes = [player('a1', 'a', 'Ana G.'), player('b1', 'b', 'Ana G.')];
    expect(computeScorers(teams, namesakes, [...goals('a1', 1), ...goals('b1', 2)])).toHaveLength(2);
  });

  it('leaves out players of other categories and unknown players', () => {
    const list = [...goals('a1', 1), ...goals('b1', 1), ...goals('ghost', 1)];
    expect(computeScorers([team('a')], players, list).map((row) => row.player.id)).toEqual(['a1']);
  });

  it('is empty without goals', () => {
    expect(summary([])).toEqual([]);
  });
});

describe('parseOwnGoal', () => {
  it('reads the values that the sheet can publish', () => {
    expect(['TRUE', 'VERDADERO', 'Sí'].map(parseOwnGoal)).toEqual([true, true, true]);
    expect(['FALSE', 'FALSO', '', undefined].map(parseOwnGoal)).toEqual([false, false, false, false]);
  });
});
