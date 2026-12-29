import { describe, expect, it } from 'vitest';
import { getMatchClock, parseStartedAt } from './matchClock';

describe('parseStartedAt', () => {
  it('reads the start in Argentina time, with or without seconds', () => {
    expect(parseStartedAt('2027-01-08 09:03:12')).toBe(Date.parse('2027-01-08T12:03:12Z'));
    expect(parseStartedAt('2027-01-08 9:03')).toBe(Date.parse('2027-01-08T12:03:00Z'));
    expect(parseStartedAt('8/1/2027 09:03:12')).toBe(Date.parse('2027-01-08T12:03:12Z'));
  });

  it('rejects empty and incomplete values', () => {
    for (const value of [undefined, '', '2027-01-08', '09:03', '2027-01-08 25:00', 'hoy 09:03']) {
      expect(parseStartedAt(value)).toBeNull();
    }
  });
});

describe('getMatchClock', () => {
  const at = (minutes: number, seconds = 0) => getMatchClock(0, (minutes * 60 + seconds) * 1000);

  it('counts the first half', () => {
    expect(at(0)).toEqual({ stage: 'first', time: '00:00' });
    expect(at(19, 59)).toEqual({ stage: 'first', time: '19:59' });
  });

  it('stops during the break and goes on from minute 20', () => {
    expect(at(20)).toEqual({ stage: 'break', time: null });
    expect(at(24, 59)).toEqual({ stage: 'break', time: null });
    expect(at(25)).toEqual({ stage: 'second', time: '20:00' });
    expect(at(44, 59)).toEqual({ stage: 'second', time: '39:59' });
  });

  it('ends after both halves', () => {
    expect(at(45)).toEqual({ stage: 'over', time: null });
    expect(at(600)).toEqual({ stage: 'over', time: null });
  });

  it('shows zero when the phone clock runs behind', () => {
    expect(at(-3)).toEqual({ stage: 'first', time: '00:00' });
  });
});
