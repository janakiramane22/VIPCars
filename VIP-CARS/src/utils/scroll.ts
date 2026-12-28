import type { MouseEvent } from "react";

const FIXED_NAV_OFFSET = 76;

function scrollBehavior(): ScrollBehavior {
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return "auto";
  }
  return "smooth";
}

export function scrollToSectionId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - FIXED_NAV_OFFSET);
  window.scrollTo({ top, behavior: scrollBehavior() });
}

export function scrollToSection(id: string) {
  return (event: MouseEvent) => {
    event.preventDefault();
    scrollToSectionId(id);
  };
}

export function scrollToTop(event?: MouseEvent) {
  event?.preventDefault();
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
}
