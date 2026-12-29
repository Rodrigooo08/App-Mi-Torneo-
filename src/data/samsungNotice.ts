import { isSamsungBrowser } from '../core/device';

const DISMISSED_KEY = 'samsung-notice-dismissed';

// Samsung Internet can darken the page over our own colors, and a page cannot tell when it does.
export function shouldShowSamsungNotice() {
  if (!isSamsungBrowser(navigator.userAgent)) return false;
  try {
    return localStorage.getItem(DISMISSED_KEY) === null;
  } catch {
    return true; // storage can be blocked, for example in a private window
  }
}

export function rememberSamsungNotice() {
  try {
    localStorage.setItem(DISMISSED_KEY, '1');
  } catch {
    // The notice will show again on the next theme change.
  }
}
