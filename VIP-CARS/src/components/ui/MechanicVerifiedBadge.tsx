import { useEffect, useId, useRef, useState } from "react";
import styles from "./MechanicVerifiedBadge.module.css";

type Props = {
  verified?: boolean;
  compact?: boolean;
  className?: string;
};

export function MechanicVerifiedBadge({ verified, compact = false, className }: Props) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();

  const open = hovered || focused || pinned;

  useEffect(() => {
    if (!pinned) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setFocused(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pinned]);

  if (verified !== true) return null;

  const tooltipText = "Verified by our mechanics";
  const labelText = compact ? "Mechanic Verified" : "Mechanic Verified";

  return (
    <div
      ref={wrapRef}
      className={[styles.wrap, className].filter(Boolean).join(" ")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        className={compact ? styles.triggerCompact : styles.trigger}
        aria-label={tooltipText}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={(e) => {
          e.stopPropagation();
          setPinned((prev) => !prev);
        }}
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 1.5L13 3.4v4.1c0 3.2-2.1 5.8-5 6.9-2.9-1.1-5-3.7-5-6.9V3.4L8 1.5z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M5.6 8.1l1.6 1.6 3.2-3.3"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {!compact && <span>{labelText}</span>}
      </button>

      {open && (
        <span id={tooltipId} role="tooltip" className={styles.tooltip}>
          {tooltipText}
        </span>
      )}
    </div>
  );
}
