const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'; // --ease-fluid in motion.css

// Runs on the tap and not from CSS, so pills do not pop by themselves when a screen opens.
export function pop(element: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate?.(
    [0.92, 1.05, 1].map((scale) => ({ transform: `scale(${scale})`, easing: EASE })),
    { duration: 300 },
  );
}
