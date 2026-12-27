import type { Player } from './players';
import { isPlayed, type Match, type Team } from './standings';

export type CardType = 'yellow' | 'red';

export type Card = { match_id: string; player_id: string; type: CardType };

export type FairPlayRow = { team: Team; played: number; yellow: number; red: number; points: number };

export type PlayerCards = { player: Player; team: Team; total: number };

const CARD_POINTS: Record<CardType, number> = { yellow: 1, red: 3 };

export function parseCardType(value = ''): CardType | null {
  const type = value.trim().toLowerCase();
  return type === 'yellow' || type === 'red' ? type : null;
}

const byName = (a: string, b: string) => a.localeCompare(b, 'es', { numeric: true });

// Order: fewer points, fewer red cards, name.
export function computeFairPlay(
  teams: Team[],
  matches: Match[],
  players: Player[],
  cards: Card[],
): FairPlayRow[] {
  const rows = new Map<string, FairPlayRow>(
    teams.map((team) => [team.id, { team, played: 0, yellow: 0, red: 0, points: 0 }]),
  );

  for (const match of matches.filter(isPlayed)) {
    for (const id of [match.home_id, match.away_id]) {
      const row = rows.get(id);
      if (row) row.played += 1;
    }
  }

  const teamOf = new Map(players.map((player) => [player.id, player.team_id]));
  for (const card of cards) {
    const row = rows.get(teamOf.get(card.player_id) ?? '');
    if (!row) continue;
    row[card.type] += 1;
    row.points += CARD_POINTS[card.type];
  }

  return [...rows.values()].sort(
    (a, b) => a.points - b.points || a.red - b.red || byName(a.team.name, b.team.name),
  );
}

// Players of the given teams with at least one card of that type, most cards first.
export function countPlayerCards(
  teams: Team[],
  players: Player[],
  cards: Card[],
  type: CardType,
): PlayerCards[] {
  const teamById = new Map(teams.map((team) => [team.id, team]));
  const totals = new Map<string, number>();
  for (const card of cards) {
    if (card.type === type) totals.set(card.player_id, (totals.get(card.player_id) ?? 0) + 1);
  }

  return players
    .flatMap((player) => {
      const team = teamById.get(player.team_id);
      const total = totals.get(player.id);
      return team && total ? [{ player, team, total }] : [];
    })
    .sort((a, b) => b.total - a.total || byName(a.player.display_name, b.player.display_name));
}
