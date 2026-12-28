import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FilterKey } from "./filters";
import styles from "../../pages/AllCars.module.css";

type Props = {
  search: string;
  activeChips: { key: FilterKey; val: string; label?: string }[];
  onRemoveSearch: () => void;
  onRemoveFilter: (key: FilterKey, val: string) => void;
  onClearAll: () => void;
};

export function ActiveFilterChips({ search, activeChips, onRemoveSearch, onRemoveFilter, onClearAll }: Props) {
  const prefersReduced = useReducedMotion();

  if (!search && activeChips.length === 0) return null;

  return (
    <div className={styles.activeChips} aria-label={"Active filters"}>
      <AnimatePresence initial={false}>
        {search && (
          <motion.button
            key="search-chip"
            type="button"
            className={styles.chip}
            onClick={onRemoveSearch}
            aria-label={"Remove search query"}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={{ duration: prefersReduced ? 0 : 0.14 }}
          >
            “{search}” ×
          </motion.button>
        )}
        {activeChips.map(({ key, val, label }) => (
          <motion.button
            key={`${key}-${val}`}
            type="button"
            className={styles.chip}
            onClick={() => onRemoveFilter(key, val)}
            aria-label={`Remove ${label ?? val}`}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={{ duration: prefersReduced ? 0 : 0.14 }}
          >
            {label ?? val} ×
          </motion.button>
        ))}
      </AnimatePresence>
      <button type="button" className={styles.clearAllBtn} onClick={onClearAll}>
        {"Clear Filters"}
      </button>
    </div>
  );
}
