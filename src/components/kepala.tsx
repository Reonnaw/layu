import type { ReactNode } from "react";

export function Kepala({ children }: { children: ReactNode }) {
  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-x-5 py-2">
      <h1 className="font-judul text-2xl font-semibold">LAYU</h1>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  );
}
