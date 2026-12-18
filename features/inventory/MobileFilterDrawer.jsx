import { useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import { FilterGroup } from "./FilterGroup";
import styles from "../../pages/AllCars.module.css";

export function MobileFilterDrawer({
  open,
  groups,
  selection,
  hasClearableState,
  onToggle,
  onApply,
  onClearAll,
  onClose,
}) {
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusables = Array.from(
        drawerRef.current.querySelectorAll(
          "button:not([disabled]), input:not([disabled]), select:not([disabled])"
        )
      );
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.drawerBackdrop} onClick={onClose}>
      <div
        ref={drawerRef}
        className={styles.drawerSheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filters-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.drawerHeader}>
          <h2 id="mobile-filters-title" className={styles.drawerTitle}>
            Filter Vehicles
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.drawerCloseBtn}
            onClick={onClose}
            aria-label="Close filters"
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
          <Button variant="secondary" onClick={onClearAll} disabled={!hasClearableState}>
            Clear Filters
          </Button>
          <Button variant="primary" onClick={onApply}>
            Submit
          </Button>
        </div>
      </div>
    </div>
  );
}
