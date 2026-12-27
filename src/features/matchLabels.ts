import type { FixtureMatch } from '../core/fixture';

export const STATUS_NAMES: Record<string, string> = {
  scheduled: 'Programado',
  live: 'En juego',
  finished: 'Finalizado',
  walkover: 'No se presentó',
  postponed: 'Postergado',
  suspended: 'Suspendido',
};

export const ROUND_NAMES: Record<string, string> = {
  semifinal: 'Semifinal',
  final: 'Final',
  third_place: 'Tercer puesto',
  seventh_place: 'Séptimo puesto',
};

const WITH_SCORE = ['finished', 'walkover', 'live'];

export const hasScore = (match: FixtureMatch) =>
  WITH_SCORE.includes(match.status) && match.home_goals !== null && match.away_goals !== null;

export const formatField = (field: string) => (/^\d+$/.test(field) ? `Cancha ${field}` : field);
