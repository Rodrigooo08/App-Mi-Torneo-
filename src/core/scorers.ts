import type { Player } from './players';
import type { Team } from './standings';

export type Goal = { player_id: string; own_goal: boolean };

export type Scorer = { player: Player; team: Team; goals: number; position: number };

// Google Sheets publishes TRUE or VERDADERO depending on the language of the sheet.
export const parseOwnGoal = (value = '') =>
  ['true', 'verdadero', 'si', 'sí', '1'].includes(value.trim().toLowerCase());

// Players of the given teams by goals, own goals excluded. Equal goals share the position.
export function computeScorers(teams: Team[], players: Player[], goals: Goal[]): Scorer[] {
  const totals = new Map<string, number>();
  for (const goal of goals) {
    if (!goal.own_goal) totals.set(goal.player_id, (totals.get(goal.player_id) ?? 0) + 1);
  }

  const teamsById = new Map(teams.map((team) => [team.id, team]));
  const rows = players
    .flatMap((player) => {
      const team = teamsById.get(player.team_id);
      const total = totals.get(player.id);
      return team && total ? [{ player, team, goals: total }] : [];
    })
    .sort((a, b) => b.goals - a.goals || a.player.display_name.localeCompare(b.player.display_name, 'es'));

  return rows.map((row) => ({
    ...row,
    position: rows.findIndex((other) => other.goals === row.goals) + 1,
  }));
}
