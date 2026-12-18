import { useCallback, useEffect, useRef } from "react";

export function useShowroomPointer(enabled, progressRef, stageRef, carParallaxRef) {
  const rafRef = useRef(null);
  const stateRef = useRef({
    cx: 0,
    cy: 0,
    tcx: 0,
    tcy: 0,
    inside: false,
  });

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    function tick() {
      const s = stateRef.current;
      const damp = Math.max(0, 1 - (progressRef?.current ?? 0) * 1.8);
      const goalCx = s.inside ? s.tcx * damp : 0;
      const goalCy = s.inside ? s.tcy * damp : 0;

      s.cx += (goalCx - s.cx) * 0.16;
      s.cy += (goalCy - s.cy) * 0.16;

      if (carParallaxRef.current) {
        carParallaxRef.current.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0)`;
      }

      const settled = Math.abs(goalCx - s.cx) < 0.08 && Math.abs(goalCy - s.cy) < 0.08;
      if (settled) {
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [progressRef, carParallaxRef]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function updateTarget(clientX, clientY) {
    if (!enabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
    stateRef.current.inside = true;
    stateRef.current.tcx = nx * 8;
    stateRef.current.tcy = ny * 4;
    startLoop();
  }

  function onMouseEnter(event) {
    updateTarget(event.clientX, event.clientY);
  }

  function onMouseMove(event) {
    updateTarget(event.clientX, event.clientY);
  }

  function onMouseLeave() {
    stateRef.current.inside = false;
    startLoop();
  }

  return { onMouseEnter, onMouseMove, onMouseLeave };
}
