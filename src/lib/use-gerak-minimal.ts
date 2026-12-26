import { useSyncExternalStore } from "react";

const KUERI = "(prefers-reduced-motion: reduce)";

function langganan(berubah: () => void) {
  const media = matchMedia(KUERI);
  media.addEventListener("change", berubah);
  return () => media.removeEventListener("change", berubah);
}

export const useGerakMinimal = () =>
  useSyncExternalStore(
    langganan,
    () => matchMedia(KUERI).matches,
    () => false,
  );
