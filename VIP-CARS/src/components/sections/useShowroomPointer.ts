import { useCallback, useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

export function useShowroomPointer(enabled: boolean, scrollProgress: MotionValue<number>) {
  const stageRef = useRef<HTMLDivElement>(null);
  const carParallaxRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const stateRef = useRef({
    cx: 0, cy: 0, tcx: 0, tcy: 0,
    inside: false,
  });

  const tick = useCallback(() => {
    const s = stateRef.current;
    const damp = Math.max(0, 1 - scrollProgress.get() * 1.8);
    const goalCx = s.inside ? s.tcx * damp : 0;
    const goalCy = s.inside ? s.tcy * damp : 0;

    s.cx += (goalCx - s.cx) * 0.16;
    s.cy += (goalCy - s.cy) * 0.16;

    if (carParallaxRef.current) {
      carParallaxRef.current.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`;
    }

    const settled =
      Math.abs(goalCx - s.cx) < 0.08 &&
      Math.abs(goalCy - s.cy) < 0.08;

    if (settled) {
      rafRef.current = null;
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [scrollProgress]);

  const startLoop = useCallback(() => {
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    if (!enabled) return;
    return scrollProgress.on("change", () => startLoop());
  }, [enabled, scrollProgress, startLoop]);

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  const updateTarget = (clientX: number, clientY: number) => {
    if (!enabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const nx = Math.max(-1, Math.min(1, (x / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, (y / rect.height - 0.5) * 2));
    const s = stateRef.current;
    s.inside = true;
    s.tcx = nx * 8;
    s.tcy = ny * 4;
    startLoop();
  };

  const onMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => updateTarget(e.clientX, e.clientY);
  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => updateTarget(e.clientX, e.clientY);
  const onMouseLeave = () => {
    stateRef.current.inside = false;
    startLoop();
  };

  return { stageRef, carParallaxRef, onMouseEnter, onMouseMove, onMouseLeave };
}
