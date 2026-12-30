// Only decoration: the date next to it already says everything.
export function PulseDot({ className }: { className: string }) {
  return <span aria-hidden="true" className={`motion-pulse absolute size-1.5 rounded-full ${className}`} />;
}
