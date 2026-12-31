import type { ReactNode } from 'react';

type Props = { role: 'status' | 'alert'; children: ReactNode };

export function Message({ role, children }: Props) {
  return (
    <p role={role} className="panel px-4 py-5 text-center text-sm text-soft">
      {children}
    </p>
  );
}
