export type Device = 'ios' | 'android' | 'other';

export function getDevice(userAgent: string, maxTouchPoints: number): Device {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  // iPadOS introduces itself as a Mac, but no Mac has a touch screen.
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return 'other';
}

export const isSamsungBrowser = (userAgent: string) => /samsungbrowser/i.test(userAgent);
