import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getDevice } from '../core/device';
import { clearInstallEvent, getInstallEvent, subscribeInstallEvent } from '../data/installEvent';

const DISMISSED_KEY = 'install-dismissed';

const device = getDevice(navigator.userAgent, navigator.maxTouchPoints);
const cameFromQr = new URLSearchParams(window.location.search).has('instalar');

function isInstalledApp() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true // iPhone
  );
}

// Storage can be blocked, for example in a private window.
function wasDismissed() {
  try {
    return localStorage.getItem(DISMISSED_KEY) !== null;
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    localStorage.setItem(DISMISSED_KEY, '1');
  } catch {
    // The card will show again on the next visit.
  }
}

export function InstallCard() {
  const dialog = useRef<HTMLDialogElement>(null);
  const installEvent = useSyncExternalStore(subscribeInstallEvent, getInstallEvent);
  const [open, setOpen] = useState(() => !isInstalledApp() && (cameFromQr || !wasDismissed()));
  const [installed, setInstalled] = useState(false);

  // A computer only gets the card when its browser can really install the app.
  const visible = open && (device !== 'other' || installEvent !== null || installed);

  useEffect(() => {
    if (!visible || dialog.current?.open) return;
    dialog.current?.showModal();
    dialog.current?.focus(); // otherwise the "not now" button starts highlighted
  }, [visible]);

  useEffect(() => {
    const onInstalled = () => {
      rememberDismissed();
      setInstalled(true);
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  if (!visible) return null;

  const close = () => {
    rememberDismissed();
    setOpen(false);
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    clearInstallEvent();
    if (outcome === 'dismissed') close();
  };

  const renderBody = () => {
    if (installed) {
      return <p className="text-sm text-soft">¡Listo! Buscá el escudo del club entre las aplicaciones de tu celular.</p>;
    }
    if (installEvent) {
      return (
        <button
          type="button"
          onClick={install}
          className="min-h-12 rounded-lg bg-accent px-4 text-base font-bold text-on-accent"
        >
          Instalar
        </button>
      );
    }
    if (device === 'ios') {
      return (
        <Steps>
          <li>Tocá <ShareIcon /> <b>Compartir</b>. Si no lo ves, está dentro del botón <b>⋯</b></li>
          <li>Elegí <b>Agregar a inicio</b></li>
          <li>Tocá <b>Agregar</b></li>
        </Steps>
      );
    }
    return (
      <Steps>
        <li>Tocá el menú <b>⋮</b> del navegador</li>
        <li>Elegí <b>Agregar a la pantalla principal</b> o <b>Instalar app</b></li>
        <li>Confirmá con <b>Instalar</b></li>
      </Steps>
    );
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="install-title"
      onClose={close}
      className="mx-auto mt-auto outline-none mb-0 w-full max-w-xl rounded-t-[20px] border border-line bg-card p-5 pb-[max(20px,env(safe-area-inset-bottom))] text-white backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <img src="/icon-192.png" alt="" className="size-14 rounded-xl" />
          <div>
            <h2 id="install-title" className="text-lg leading-6 font-bold">Instalá la app de la Copa</h2>
            <p className="text-sm text-soft">Gratis, sin tienda de aplicaciones y casi sin ocupar espacio.</p>
          </div>
        </div>
        {renderBody()}
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="min-h-11 rounded-lg bg-chip px-4 text-sm font-medium text-soft"
        >
          {installed ? 'Cerrar' : 'Ahora no, ver la web'}
        </button>
      </div>
    </dialog>
  );
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-6">{children}</ol>;
}

function ShareIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="inline size-5 align-text-bottom text-accent">
      <path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2" />
    </svg>
  );
}
