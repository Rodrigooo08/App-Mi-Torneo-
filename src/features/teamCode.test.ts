import { expect, test } from 'vitest';
import { getTeamCode } from './teamCode';

test.each([
  ['Villa Jardín', 'VJ'],
  ['Unión Ciudad de Nieva', 'UCN'],
  ['Los Perales', 'PER'],
  ['Chijra', 'CHI'],
  ['Cupo A1', 'A1'],
])('%s is %s', (name, code) => {
  expect(getTeamCode(name)).toBe(code);
});
