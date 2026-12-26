import type { ReactNode } from "react";
import { NAIK, useMuncul } from "@/lib/use-muncul";

type Props = { className?: string; children: ReactNode };

export function Muncul({ className, children }: Props) {
  const ref = useMuncul<HTMLDivElement>(NAIK);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
