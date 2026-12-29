import type { ReactNode } from 'react';

type Props = { role: 'status' | 'alert'; children: ReactNode };

export function Message({ role, children }: Props) {
  return (
    <p role={role} className="rounded-2xl border border-line bg-card px-4 py-6 text-center text-soft shadow-card">
      {children}
    </p>
  );
}
