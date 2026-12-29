import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { getDevice } from '../core/device';
import { clearInstallEvent, getInstallEvent, subscribeInstallEvent } from '../data/installEvent';

const DISMISSED_KEY = 'install-dismissed';

const device = getDevice(navigator.userAgent, navigator.maxTouchPoints);
// Browsers without this event, such as Firefox, only allow installing by hand.
const canPrompt = 'onbeforeinstallprompt' in window;
// Chrome allows installing after one tap and about 30 seconds on the page.
const MAX_WAIT_MS = 45_000;

const COUNTDOWN_FROM = 5;
// Chrome only opens its install window within 5 seconds of the tap, so each
// count is slightly shorter than a second to finish in time.
const COUNT_MS = 900;

type Step = 'start' | 'steps' | 'countdown' | 'confirming' | 'installing' | 'installed';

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
  const [count, setCount] = useState(COUNTDOWN_FROM);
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
  const preparing = step === 'steps' && device === 'android' && canPrompt && !installEvent && !gaveUp;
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

  const onCount = useEffectEvent(() => {
    if (count > 1) setCount(count - 1);
    else if (navigator.userActivation?.isActive === false) setStep('steps'); // too late: ask for a tap
    else openInstallWindow();
  });
  useEffect(() => {
    if (step !== 'countdown') return;
    const timer = setTimeout(onCount, COUNT_MS);
    return () => clearTimeout(timer);
  }, [step, count]);

  if (!visible) return null;

  const start = () => {
    setCount(COUNTDOWN_FROM);
    setStep(installEvent ? 'countdown' : 'steps');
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
    if (step === 'start') return <PrimaryButton onClick={start}>Instalar</PrimaryButton>;
    if (step === 'countdown') {
      return (
        <>
          <p className="text-center text-sm text-soft">
            La instalación se abre en
            <span aria-hidden="true" className="block text-5xl leading-14 font-bold text-accent tabular-nums">{count}</span>
            <span className="sr-only"> unos segundos</span>
          </p>
          <PrimaryButton onClick={openInstallWindow}>Instalar ahora</PrimaryButton>
        </>
      );
    }
    if (installEvent) {
      return (
        <>
          <p role="status" className="text-sm text-soft">¡Ya está! Tu celular puede instalarla solo: tocá el botón.</p>
          <PrimaryButton onClick={openInstallWindow}>Instalar ahora</PrimaryButton>
        </>
      );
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
        {preparing && (
          <p role="status" className="text-sm text-soft">
            O esperá unos 30 segundos: tu navegador está habilitando el botón para instalarla directo.
          </p>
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
          {installed || step === 'installing' ? 'Cerrar' : 'Ahora no, ver la web'}
        </button>
      </div>
    </dialog>
  );
}

function PrimaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-12 rounded-lg bg-accent px-4 text-base font-bold text-on-accent"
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
