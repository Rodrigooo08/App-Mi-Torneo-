import type { FixtureMatch } from './fixture';
import { isPlayed, type Cup, type Team } from './standings';

export type Side = 'home' | 'away';

// home and away say who plays while the sheet does not have the teams yet.
export type CupSlot = { id: string; title: string; home: string; away: string; match: FixtureMatch | null };

export type CupBracket = {
  semifinals: CupSlot[];
  final: CupSlot;
  placement: CupSlot; // third place in the gold cup, seventh place in the silver cup
  others: FixtureMatch[]; // repeated matches or matches with an unknown round, so none gets lost
};

const CUPS: Record<Cup, { best: number; placementRound: string; placementTitle: string }> = {
  gold: { best: 1, placementRound: 'third_place', placementTitle: 'Tercer puesto' },
  silver: { best: 3, placementRound: 'seventh_place', placementTitle: 'Séptimo puesto' },
};

// Goals first, then penalties. Null while the match is open or the tie is not resolved.
export function getWinner(match: FixtureMatch): Side | null {
  if (!isPlayed(match)) return null;
  if (match.home_goals !== match.away_goals) return match.home_goals > match.away_goals ? 'home' : 'away';
  const { home_penalties: home, away_penalties: away } = match;
  if (home === null || away === null || home === away) return null;
  return home > away ? 'home' : 'away';
}

const kickoff = (match: FixtureMatch) => `${match.date ?? '9999'} ${match.time ?? '99'}`;

// The first semifinal opens with a Group A team and the second one with a Group B team.
// Matches that do not say so (no teams yet, or loaded the other way round) take the free places.
function placeSemifinals(matches: FixtureMatch[], teams: Map<string, Team>) {
  const places: (FixtureMatch | null)[] = [null, null];
  const pending: FixtureMatch[] = [];
  for (const match of matches) {
    const place = ['A', 'B'].indexOf(teams.get(match.home_id)?.group ?? '');
    if (place !== -1 && !places[place]) places[place] = match;
    else pending.push(match);
  }
  return places.map((match) => match ?? pending.shift() ?? null);
}

export function getBracket(cup: Cup, matches: FixtureMatch[], teams: Map<string, Team>): CupBracket {
  const { best, placementRound, placementTitle } = CUPS[cup];
  const cupMatches = matches
    .filter((match) => match.phase === cup)
    .sort((a, b) => kickoff(a).localeCompare(kickoff(b)));
  const inRound = (round: string) => cupMatches.filter((match) => match.round === round);

  const places = placeSemifinals(inRound('semifinal'), teams);
  const final = inRound('final')[0] ?? null;
  const placement = inRound(placementRound)[0] ?? null;
  const used = [...places, final, placement];

  return {
    semifinals: [
      { id: 'semifinal-1', title: 'Semifinal 1', home: `${best}° Grupo A`, away: `${best + 1}° Grupo B`, match: places[0] },
      { id: 'semifinal-2', title: 'Semifinal 2', home: `${best}° Grupo B`, away: `${best + 1}° Grupo A`, match: places[1] },
    ],
    final: { id: 'final', title: 'Final', home: 'Ganador semifinal 1', away: 'Ganador semifinal 2', match: final },
    placement: {
      id: 'placement',
      title: placementTitle,
      home: 'Perdedor semifinal 1',
      away: 'Perdedor semifinal 2',
      match: placement,
    },
    others: cupMatches.filter((match) => !used.includes(match)),
  };
}
