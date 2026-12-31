import { useEffect, useRef } from 'react';
import { rememberSamsungNotice } from '../data/samsungNotice';

// A tap outside only closes it. "Entendido" also stops it from showing again.
export function SamsungNotice({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={box}
      role="dialog"
      aria-labelledby="samsung-notice-title"
      className="absolute top-full right-3 left-3 rounded-lg border border-line bg-card px-3 pt-2.5 pb-1 text-ink shadow-xl min-[400px]:left-auto min-[400px]:w-90"
    >
      <p id="samsung-notice-title" className="font-display text-base leading-5 font-bold">
        ¿Ves los colores muy oscuros?
      </p>
      <p className="mt-1 text-sm text-soft">
        Puede ser el modo oscuro de tu navegador. En su menú, entrá a <b>Ajustes</b>, <b>Vista de páginas web y
        desplazamiento</b>, <b>Modo oscuro</b>, y desactivá el modo oscuro forzado para las páginas. Los nombres pueden
        variar según la versión.
      </p>
      <button
        type="button"
        onClick={() => {
          rememberSamsungNotice();
          onClose();
        }}
        className="-ml-2 min-h-11 px-2 text-sm font-semibold text-accent"
      >
        Entendido
      </button>
    </div>
  );
}
