import styles from "../../pages/AllCars.module.css";

export function ActiveFilterChips({
  search,
  activeChips,
  onRemoveSearch,
  onRemoveFilter,
  onClearAll,
}) {
  const trimmedSearch = search.trim();
  if (!trimmedSearch && activeChips.length === 0) {
    return null;
  }

  return (
    <div className={styles.activeChips} aria-label="Active filters">
      {trimmedSearch && (
        <button
          type="button"
          className={styles.chip}
          onClick={onRemoveSearch}
          aria-label={`Remove search query ${trimmedSearch}`}
        >
          “{trimmedSearch}” ×
        </button>
      )}
      {activeChips.map(({ key, val }) => (
        <button
          key={`${key}-${val}`}
          type="button"
          className={styles.chip}
          onClick={() => onRemoveFilter(key, val)}
          aria-label={`Remove filter ${val}`}
        >
          {val} ×
        </button>
      ))}
      <button type="button" className={styles.clearAllBtn} onClick={onClearAll}>
        Clear Filters
      </button>
    </div>
  );
}
