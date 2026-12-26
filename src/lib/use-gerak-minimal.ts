import { useSyncExternalStore } from "react";

export const KUERI_GERAK_MINIMAL = "(prefers-reduced-motion: reduce)";

function langganan(berubah: () => void) {
  const media = matchMedia(KUERI_GERAK_MINIMAL);
  media.addEventListener("change", berubah);
  return () => media.removeEventListener("change", berubah);
}

export const useGerakMinimal = () =>
  useSyncExternalStore(
    langganan,
    () => matchMedia(KUERI_GERAK_MINIMAL).matches,
    () => false,
  );
