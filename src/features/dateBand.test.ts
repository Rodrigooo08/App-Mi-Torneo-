import { expect, test } from 'vitest';
import { getBandDate, getBandKind } from './dateBand';

test('reads the first day of the date text', () => {
  expect(getBandDate('8 de enero al 5 de febrero de 2027')).toEqual({ day: '08', month: 'ene' });
  expect(getBandDate('16 y 17 de diciembre de 2026')).toEqual({ day: '16', month: 'dic' });
  expect(getBandDate('Escuela de fútbol')).toBeNull();
});

test('tells the kind from the topic and the title', () => {
  expect(getBandKind({ topic: 'Deportes', title: 'Campeonato juvenil de verano' })).toBe('opening');
  expect(getBandKind({ topic: 'Institucional', title: 'Nueva Comisión Directiva' })).toBe('organization');
  expect(getBandKind({ topic: 'Deportes', title: 'Finales de la Copa' })).toBe('finals');
});
