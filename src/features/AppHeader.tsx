import crest from '../assets/crest.png';
import { ThemeToggle } from './ThemeToggle';

export function AppHeader({ screenName }: { screenName: string }) {
  return (
    <header className="sticky top-0 z-20 bg-header text-white shadow-md">
      <div className="relative mx-auto flex max-w-xl items-center gap-2 px-3 py-2 min-[400px]:px-4">
        <img
          src={crest}
          alt="Escudo del Club Atlético Villa Jardín de Reyes"
          className="size-11 shrink-0 rounded-full bg-white p-0.5"
        />
        <div className="min-w-0 flex-1 font-display">
          <p className="text-sm leading-4 font-bold tracking-wide text-white/85">COPA DE VERANO 2027</p>
          <h1 className="text-2xl leading-6 font-extrabold">{screenName}</h1>
        </div>
        <ThemeToggle />
        {/* Only the look for now: there is no login yet. */}
        <button
          type="button"
          aria-disabled="true"
          className="min-h-11 shrink-0 rounded-full border border-white/40 px-2 font-display text-[15px] leading-4 font-bold whitespace-nowrap text-white min-[360px]:px-3"
        >
          Iniciar sesión
        </button>
      </div>
    </header>
  );
}
