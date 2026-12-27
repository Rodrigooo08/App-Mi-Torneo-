import { describe, expect, it } from 'vitest';
import { computeFairPlay, countPlayerCards, parseCardType, type Card, type CardType } from './fairPlay';
import type { Player } from './players';
import type { Match, Team } from './standings';

const team = (id: string): Team => ({ id, name: id, category_id: 'm1', color: '#000000' });

const player = (id: string, team_id: string): Player => ({ id, team_id, display_name: id });

const card = (player_id: string, type: CardType): Card => ({ match_id: 'x', player_id, type });

const match = (home_id: string, away_id: string, phase = 'league', status = 'finished'): Match => ({
  id: `${home_id}-${away_id}`, category_id: 'm1', phase, status, home_id, away_id, home_goals: 1, away_goals: 0,
});

const teams = [team('a'), team('b'), team('c')];
const players = [player('a1', 'a'), player('a2', 'a'), player('b1', 'b'), player('z1', 'other')];

describe('computeFairPlay', () => {
  it('adds 1 point per yellow and 3 per red', () => {
    const cards = [card('a1', 'yellow'), card('a2', 'yellow'), card('a1', 'red')];
    const row = computeFairPlay(teams, [], players, cards).find((item) => item.team.id === 'a');
    expect(row).toMatchObject({ yellow: 2, red: 1, points: 5 });
  });

  it('puts the team with fewer points first', () => {
    const cards = [card('a1', 'red'), card('b1', 'yellow')];
    expect(computeFairPlay(teams, [], players, cards).map((row) => row.team.id)).toEqual(['c', 'b', 'a']);
  });

  it('puts fewer red cards first when points are equal, then the name', () => {
    const cards = [card('a1', 'red'), card('b1', 'yellow'), card('b1', 'yellow'), card('b1', 'yellow')];
    expect(computeFairPlay(teams, [], players, cards).map((row) => row.team.id)).toEqual(['c', 'b', 'a']);
    expect(computeFairPlay(teams, [], players, []).map((row) => row.team.id)).toEqual(['a', 'b', 'c']);
  });

  it('counts played matches of every phase and skips pending ones', () => {
    const matches = [match('a', 'b'), match('a', 'c', 'gold'), match('b', 'c', 'league', 'scheduled')];
    const played = computeFairPlay(teams, matches, players, []).map((row) => [row.team.id, row.played]);
    expect(Object.fromEntries(played)).toEqual({ a: 2, b: 1, c: 1 });
  });

  it('ignores cards of unknown players and of other categories', () => {
    const cards = [card('z1', 'red'), card('missing', 'red')];
    expect(computeFairPlay(teams, [], players, cards).every((row) => row.points === 0)).toBe(true);
  });
});

describe('countPlayerCards', () => {
  it('lists only the chosen type, most cards first', () => {
    const cards = [card('a1', 'yellow'), card('b1', 'yellow'), card('b1', 'yellow'), card('a2', 'red')];
    const list = countPlayerCards(teams, players, cards, 'yellow');
    expect(list.map((row) => [row.player.id, row.total])).toEqual([['b1', 2], ['a1', 1]]);
  });

  it('leaves out players of other categories', () => {
    expect(countPlayerCards(teams, players, [card('z1', 'red')], 'red')).toEqual([]);
  });
});

describe('parseCardType', () => {
  it('accepts extra spaces and capitals, and rejects anything else', () => {
    expect(parseCardType(' Yellow ')).toBe('yellow');
    expect(parseCardType('red')).toBe('red');
    expect(parseCardType('')).toBeNull();
    expect(parseCardType('blue')).toBeNull();
  });
});
