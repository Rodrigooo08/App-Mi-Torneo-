import { useEffect, useState } from 'react';
import { getMatchClock, type MatchClock } from '../core/matchClock';

const STAGE_NAMES: Record<MatchClock['stage'], string> = {
  first: '1er tiempo',
  break: 'Entretiempo',
  second: '2do tiempo',
  over: 'Tiempo cumplido',
};

export function LiveClock({ startedAt }: { startedAt: number | null | undefined }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const clock = startedAt ? getMatchClock(startedAt, now) : null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 text-xs font-bold whitespace-nowrap text-on-accent">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-on-accent motion-safe:animate-pulse" />
      {['En juego', clock && STAGE_NAMES[clock.stage]].filter(Boolean).join(' · ')}
      {clock?.time && <span className="tabular-nums">{clock.time}</span>}
    </span>
  );
}
