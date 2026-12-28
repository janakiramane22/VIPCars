import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useScrollLock } from "../../hooks/useScrollLock";
import { Button } from "../../components/ui/Button";
import { FilterGroup } from "./FilterGroup";
import type { FilterKey, Selection, filterGroups } from "./filters";
import styles from "../../pages/AllCars.module.css";

type Props = {
  open: boolean;
  groups: ReturnType<typeof filterGroups>;
  selection: Selection;
  activeCount: number;
  onToggle: (key: FilterKey, id: string) => void;
  onApply: () => void;
  onClearAll: () => void;
  onClose: () => void;
};

export function MobileFilterDrawer({
  open,
  groups,
  selection,
  activeCount,
  onToggle,
  onApply,
  onClearAll,
  onClose,
}: Props) {
  const prefersReduced = useReducedMotion();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), select:not([disabled])"),
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.drawerBackdrop}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, pointerEvents: "none", transition: { duration: prefersReduced ? 0 : 0.2, ease: [0.4, 0, 0.2, 1] } }}
        >
          <motion.div
            ref={drawerRef}
            className={styles.drawerSheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filters-title"
            onClick={(e) => e.stopPropagation()}
            initial={prefersReduced ? { opacity: 0 } : { y: "100%" }}
            animate={{ opacity: 1, y: 0, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
            exit={prefersReduced ? { opacity: 0, transition: { duration: 0 } } : { y: "100%", transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } }}
          >
            <div className={styles.drawerHeader}>
              <h2 id="mobile-filters-title" className={styles.drawerTitle}>
                {"Filter Vehicles"}
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.drawerCloseBtn}
                onClick={onClose}
                aria-label={"Close filters"}
              >
                ×
              </button>
            </div>

            <div className={styles.drawerBody}>
              {groups.map((group) => (
                <FilterGroup
                  key={group.key}
                  group={group}
                  selected={selection[group.key] ?? []}
                  onToggle={(id) => onToggle(group.key, id)}
                />
              ))}
            </div>

            <div className={styles.drawerFooter}>
              <Button variant="secondary" onClick={onClearAll} disabled={activeCount === 0}>
                {"Clear Filters"}
              </Button>
              <Button variant="primary" onClick={onApply}>
                {"Submit"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
