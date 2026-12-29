import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { applyTheme, getTheme } from '../data/theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme);
  const next = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={next === 'dark' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
