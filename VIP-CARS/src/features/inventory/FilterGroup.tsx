import { useState } from "react";
import type { filterGroups } from "./filters";
import styles from "../../pages/AllCars.module.css";

type Props = {
  group: ReturnType<typeof filterGroups>[number];
  selected: string[];
  onToggle: (id: string) => void;
};

export function FilterGroup({ group, selected, onToggle }: Props) {
  const [open, setOpen] = useState(!!group.initiallyOpen);

  return (
    <div className={styles.filterGroup}>
      <button type="button" className={styles.filterTrigger} onClick={() => setOpen((p) => !p)} aria-expanded={open}>
        <span>{group.title}</span>
        <svg className={styles.chevronIcon} data-open={open || undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className={styles.filterOptions}>
          {group.options.map(({ id, label }) => (
            <label key={id} className={styles.checkLabel}>
              <input type="checkbox" checked={selected.includes(id)} onChange={() => onToggle(id)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
