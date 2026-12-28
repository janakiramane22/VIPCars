import { useEffect } from "react";

let lockCount = 0;

/** Locks document scrolling while `locked` is true, supporting overlapping overlays. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    lockCount += 1;
    document.documentElement.setAttribute("data-locked", "true");
    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        document.documentElement.removeAttribute("data-locked");
      }
    };
  }, [locked]);
}
