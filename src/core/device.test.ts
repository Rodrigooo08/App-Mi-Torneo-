import { describe, expect, it } from 'vitest';
import { getDevice, isSamsungBrowser } from './device';

describe('getDevice', () => {
  it('recognises Android phones', () => {
    expect(getDevice('Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0.0.0 Mobile', 5)).toBe('android');
  });

  it('recognises iPhones', () => {
    expect(getDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Safari/604.1', 5)).toBe('ios');
  });

  it('tells an iPad from a Mac by its touch screen', () => {
    const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15';
    expect(getDevice(userAgent, 5)).toBe('ios');
    expect(getDevice(userAgent, 0)).toBe('other');
  });
});

const SAMSUNG =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36';

it('tells Samsung Internet from Chrome on the same phone', () => {
  expect(isSamsungBrowser(SAMSUNG)).toBe(true);
  expect(isSamsungBrowser(SAMSUNG.replace('SamsungBrowser/29.0 ', ''))).toBe(false);
});
