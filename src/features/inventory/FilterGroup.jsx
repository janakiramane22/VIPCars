import { useState } from "react";
import styles from "../../pages/AllCars.module.css";

export function FilterGroup({ group, selected, onToggle }) {
  const [open, setOpen] = useState(Boolean(group.initiallyOpen));

  return (
    <div className={styles.filterGroup}>
      <button
        type="button"
        className={styles.filterTrigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <span>{group.title}</span>
        <svg
          className={styles.chevronIcon}
          data-open={open || undefined}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div className={styles.filterOptions}>
          {group.options.map(({ id, label }) => (
            <label key={id} className={styles.checkLabel}>
              <input
                type="checkbox"
                checked={selected.includes(id)}
                onChange={() => onToggle(id)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
