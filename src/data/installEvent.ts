// Chrome's event is not in TypeScript's DOM types.
export type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

let current: InstallEvent | null = null;
const listeners = new Set<() => void>();

function set(event: InstallEvent | null) {
  current = event;
  listeners.forEach((listener) => listener());
}

// Chrome may fire this before React renders, so it is captured on import.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault(); // our own card replaces Chrome's banner
  set(event as InstallEvent);
});

export const getInstallEvent = () => current;

export const clearInstallEvent = () => set(null); // each event works only once

export function subscribeInstallEvent(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
