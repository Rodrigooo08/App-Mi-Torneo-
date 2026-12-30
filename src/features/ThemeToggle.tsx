import { Moon, Sun } from 'lucide-react';
import { useCallback, useState } from 'react';
import { shouldShowSamsungNotice } from '../data/samsungNotice';
import { applyTheme, getTheme } from '../data/theme';
import { SamsungNotice } from './SamsungNotice';

export function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const closeNotice = useCallback(() => setNoticeOpen(false), []);
  const next = theme === 'dark' ? 'light' : 'dark';
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <>
      <span className="relative shrink-0">
        <button
          type="button"
          aria-label={next === 'dark' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
          onClick={() => {
            applyTheme(next);
            setTheme(next);
            setNoticeOpen(shouldShowSamsungNotice());
          }}
          className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <span className="motion-theme-icon">
            <Icon aria-hidden="true" className="size-5" />
          </span>
        </button>
        {noticeOpen && (
          <span
            aria-hidden="true"
            className="absolute top-full left-1/2 size-4 -translate-x-1/2 rotate-45 border border-line bg-card"
          />
        )}
      </span>
      {/* Placed by the header, right under the button and its arrow. */}
      {noticeOpen && <SamsungNotice onClose={closeNotice} />}
    </>
  );
}
