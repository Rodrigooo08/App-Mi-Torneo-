import { useState } from 'react';
import { isSamsungBrowser } from '../core/device';

const DISMISSED_KEY = 'samsung-notice-dismissed';

// Storage can be blocked, for example in a private window.
function wasDismissed() {
  try {
    return localStorage.getItem(DISMISSED_KEY) !== null;
  } catch {
    return false;
  }
}

// Samsung Internet can darken the page over our own colors, and a page cannot tell when it does.
export function SamsungNotice() {
  const [open, setOpen] = useState(() => isSamsungBrowser(navigator.userAgent) && !wasDismissed());
  if (!open) return null;

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      // The notice will show again on the next visit.
    }
  };

  return (
    <aside aria-label="Colores en el navegador de Samsung" className="rounded-2xl border border-line bg-card px-4 pt-3 pb-1 shadow-card">
      <p className="font-display text-lg leading-6 font-bold">¿Ves los colores muy oscuros?</p>
      <p className="mt-1 text-sm text-soft">
        Puede ser el modo oscuro de tu navegador. En su menú, entrá a <b>Ajustes</b>, <b>Vista de páginas web y
        desplazamiento</b>, <b>Modo oscuro</b>, y desactivá el modo oscuro forzado para las páginas. Los nombres pueden
        variar según la versión.
      </p>
      <button type="button" onClick={close} className="-ml-2 min-h-11 px-2 text-sm font-semibold text-accent">
        Entendido
      </button>
    </aside>
  );
}
