export type Team = {
  id: string;
  category_id: string;
  name: string;
  color: string;
  draw_order?: number;
  group?: string; // A or B, empty until the draw
};

export type Match = {
  id: string;
  category_id: string;
  phase: string;
  status: string;
  home_id: string;
  away_id: string;
  home_goals: number | null;
  away_goals: number | null;
};

export type Standing = {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

type PlayedMatch = Match & { home_goals: number; away_goals: number };

export function isPlayed(match: Match): match is PlayedMatch {
  const closed = match.status === 'finished' || match.status === 'walkover';
  return closed && match.home_goals !== null && match.away_goals !== null;
}

function buildRows(teams: Team[], matches: PlayedMatch[]): Standing[] {
  const rows = new Map<string, Standing>(
    teams.map((team) => [
      team.id,
      { team, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0 },
    ]),
  );

  const add = (row: Standing, scored: number, received: number) => {
    row.played += 1;
    row.goalsFor += scored;
    row.goalsAgainst += received;
    row.goalDifference = row.goalsFor - row.goalsAgainst;
    if (scored > received) {
      row.won += 1;
      row.points += 3;
    } else if (scored === received) {
      row.drawn += 1;
      row.points += 1;
    } else {
      row.lost += 1;
    }
  };

  for (const match of matches) {
    const home = rows.get(match.home_id);
    const away = rows.get(match.away_id);
    if (!home || !away) continue;
    add(home, match.home_goals, match.away_goals);
    add(away, match.away_goals, match.home_goals);
  }

  return [...rows.values()];
}

const byDifferenceAndGoals = (a: Standing, b: Standing) =>
  b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;

const byDraw = (a: Standing, b: Standing) =>
  (a.team.draw_order ?? Infinity) - (b.team.draw_order ?? Infinity) ||
  a.team.name.localeCompare(b.team.name);

// Order: points, goal difference, goals for, head-to-head, draw.
export function computeStandings(teams: Team[], matches: Match[]): Standing[] {
  const played = matches.filter(isPlayed);
  const rows = buildRows(teams, played).sort((a, b) => b.points - a.points || byDifferenceAndGoals(a, b));

  const groups: Standing[][] = [];
  for (const row of rows) {
    const group = groups.at(-1);
    if (group && group[0].points === row.points && byDifferenceAndGoals(group[0], row) === 0) {
      group.push(row);
    } else {
      groups.push([row]);
    }
  }

  return groups.flatMap((group) => {
    if (group.length === 1) return group;
    const ids = new Set(group.map((row) => row.team.id));
    const direct = buildRows(
      group.map((row) => row.team),
      played.filter((match) => ids.has(match.home_id) && ids.has(match.away_id)),
    );
    const directById = new Map(direct.map((row) => [row.team.id, row]));
    return [...group].sort((a, b) => {
      const first = directById.get(a.team.id)!;
      const second = directById.get(b.team.id)!;
      return second.points - first.points || byDifferenceAndGoals(first, second) || byDraw(a, b);
    });
  });
}

export type GroupStandings = { group: string | null; standings: Standing[] };

export type Cup = 'gold' | 'silver';

// First and second of each group play the gold cup, the rest play the silver cup.
export const getCup = (position: number): Cup => (position <= 2 ? 'gold' : 'silver');

// One table per group, in order. A null group at the end holds the teams without a group.
// Only matches between teams of the same group count.
export function computeGroupStandings(teams: Team[], matches: Match[]): GroupStandings[] {
  const names = [...new Set(teams.map((team) => team.group ?? null))];
  const known = names.filter((name) => name !== null).sort();
  const groups = names.includes(null) ? [...known, null] : known;

  return groups.map((group) => ({
    group,
    standings: computeStandings(teams.filter((team) => (team.group ?? null) === group), matches),
  }));
}
