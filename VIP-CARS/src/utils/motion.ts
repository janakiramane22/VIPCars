export function slideVariants(prefersReduced: boolean | null) {
  return {
    enter: (dir: number) => (prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * 36, scale: 0.96 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (dir: number) => (prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * -36, scale: 0.96 }),
  };
}

export function slideTransition(prefersReduced: boolean | null) {
  return {
    duration: prefersReduced ? 0 : 0.42,
    ease: [0.16, 1, 0.3, 1] as const,
  };
}

export function revealProps(prefersReduced: boolean | null, yOffset = 8) {
  return {
    initial: prefersReduced ? { opacity: 0 } : { opacity: 0, y: yOffset },
    animate: { opacity: 1, y: 0, transition: { duration: prefersReduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] as const } },
    exit: prefersReduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -yOffset / 2, transition: { duration: 0.14, ease: [0.4, 0, 0.2, 1] as const } },
  };
}

export function scrollRevealProps(prefersReduced: boolean | null) {
  return {
    initial: prefersReduced ? false : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 } as const,
    transition: { duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] as const },
  };
}
