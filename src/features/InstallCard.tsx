import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getDevice } from '../core/device';
import { clearInstallEvent, getInstallEvent, subscribeInstallEvent } from '../data/installEvent';

const DISMISSED_KEY = 'install-dismissed';

const device = getDevice(navigator.userAgent, navigator.maxTouchPoints);
// Browsers without this event, such as Firefox, only allow installing by hand.
const canPrompt = 'onbeforeinstallprompt' in window;
// Chrome allows installing after one tap and about 30 seconds on the page.
const MAX_WAIT_MS = 45_000;

// Time to read the manual steps before the button can be tapped.
const COUNTDOWN_SECONDS = 5;

type Step = 'start' | 'steps' | 'confirming' | 'installing' | 'installed';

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
  const [step, setStep] = useState<Step>('start');
  const [count, setCount] = useState(COUNTDOWN_SECONDS);
  const [requested, setRequested] = useState(false); // tapped before the browser was ready
  const [gaveUp, setGaveUp] = useState(false);
  const installed = step === 'installed';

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
      setStep('installed');
    };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  // The event may never come, for example when the app is already installed.
  const preparing = step === 'steps' && requested && !installEvent && !gaveUp;
  useEffect(() => {
    if (!preparing) return;
    const timer = setTimeout(() => setGaveUp(true), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, [preparing]);

  const close = () => {
    rememberDismissed();
    setOpen(false);
  };

  const openInstallWindow = async () => {
    if (!installEvent) return;
    setStep('confirming');
    try {
      await installEvent.prompt();
      const { outcome } = await installEvent.userChoice;
      if (outcome === 'dismissed') close();
      // "appinstalled" can arrive before the answer does.
      else setStep((current) => (current === 'installed' ? current : 'installing'));
    } catch {
      setGaveUp(true);
      setStep('steps');
    }
    clearInstallEvent();
  };

  useEffect(() => {
    if (step !== 'steps' || count === 0) return;
    const timer = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(timer);
  }, [step, count]);

  if (!visible) return null;

  const install = () => (installEvent ? openInstallWindow() : setRequested(true));

  const installLabel = () => {
    if (count > 0) return `Instalar (${count})`;
    if (preparing) return 'Preparando…';
    return requested ? 'Instalar ahora' : 'Instalar';
  };

  const renderBody = () => {
    if (step === 'installed') {
      return (
        <p role="status" className="text-sm text-soft">
          ¡Listo! Buscá el escudo del club entre las aplicaciones de tu celular.
        </p>
      );
    }
    if (step === 'installing') {
      return (
        <p role="status" className="text-sm text-soft">
          Instalando… En unos segundos vas a ver el escudo del club entre tus aplicaciones.
        </p>
      );
    }
    if (step === 'confirming') {
      return <p role="status" className="text-sm text-soft">Confirmá la instalación en la ventana de tu celular.</p>;
    }
    if (step === 'start') {
      // On a computer the button is enough: the steps are for phones.
      return <PrimaryButton onClick={device === 'other' ? install : () => setStep('steps')}>Instalar</PrimaryButton>;
    }
    if (device === 'ios') {
      return (
        <Steps>
          <li>Tocá <ShareIcon /> <b>Compartir</b>. Si no lo ves, está dentro del botón <b>⋯</b></li>
          <li>Elegí <b>Agregar a inicio</b>. Si no aparece, tocá <b>Ver más</b></li>
          <li>Tocá <b>Agregar</b></li>
        </Steps>
      );
    }
    return (
      <>
        <Steps>
          <li>Tocá el menú <b>⋮</b> del navegador</li>
          <li>Elegí <b>Agregar a la pantalla principal</b> o <b>Instalar app</b></li>
          <li>Confirmá con <b>Instalar</b></li>
        </Steps>
        {canPrompt && !gaveUp && (
          <>
            <p role="status" className="text-sm text-soft">
              {preparing
                ? 'Tu navegador está habilitando la instalación. Puede tardar unos 30 segundos.'
                : requested
                  ? '¡Ya está! Tocá el botón para instalar.'
                  : 'O instalala directo con este botón:'}
            </p>
            <PrimaryButton onClick={install} disabled={count > 0 || preparing}>{installLabel()}</PrimaryButton>
          </>
        )}
        {gaveUp && (
          <p role="status" className="text-sm text-soft">
            Si ya la instalaste, buscá el escudo del club entre tus aplicaciones.
          </p>
        )}
      </>
    );
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="install-title"
      onClose={close}
      className="mx-auto mt-auto outline-none mb-0 w-full max-w-xl rounded-t-[20px] border border-line bg-card p-5 pb-[max(20px,env(safe-area-inset-bottom))] text-ink backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <img src="/icon-192.png" alt="" className="size-14 rounded-xl" />
          <div>
            <h2 id="install-title" className="font-display text-2xl leading-7 font-bold">Instalá la app de la Copa</h2>
            <p className="text-sm text-soft">Gratis, sin tienda de aplicaciones y casi sin ocupar espacio.</p>
          </div>
        </div>
        {renderBody()}
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="min-h-11 rounded-full bg-chip px-4 text-sm font-medium text-soft"
        >
          {installed || step === 'installing' ? 'Cerrar' : 'Ahora no, ver la web'}
        </button>
      </div>
    </dialog>
  );
}

type PrimaryButtonProps = { onClick: () => void; disabled?: boolean; children: ReactNode };

function PrimaryButton({ onClick, disabled, children }: PrimaryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-12 rounded-full bg-brand px-4 text-base font-semibold text-white tabular-nums disabled:bg-chip disabled:text-soft"
    >
      {children}
    </button>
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
