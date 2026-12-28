import { useState, type FormEvent, type RefObject } from "react";
import { Button } from "../../components/ui/Button";
import type { FilterKey, Selection, SortOption, filterGroups } from "./filters";
import styles from "../../pages/AllCars.module.css";

const PRIMARY_FILTER_KEYS = new Set<FilterKey>(["brand", "model", "price", "year"]);

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
  groups: ReturnType<typeof filterGroups>;
  selection: Selection;
  onSelectFilter: (key: FilterKey, id: string) => void;
  activeCount: number;
  hasDraftValues: boolean;
  hasPendingChanges: boolean;
  onApplyFilters: () => void;
  onClearAll: () => void;
  filterBtnRef: RefObject<HTMLButtonElement | null>;
  onOpenDrawer: () => void;
};

export function FilterPanel({
  search,
  onSearchChange,
  sort,
  onSortChange,
  groups,
  selection,
  onSelectFilter,
  activeCount,
  hasDraftValues,
  hasPendingChanges,
  onApplyFilters,
  onClearAll,
  filterBtnRef,
  onOpenDrawer,
}: Props) {
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryGroups = groups.filter((g) => PRIMARY_FILTER_KEYS.has(g.key));
  const moreGroups = groups.filter((g) => !PRIMARY_FILTER_KEYS.has(g.key));
  const moreActiveCount = moreGroups.reduce((sum, g) => sum + (selection[g.key]?.length ?? 0), 0);

  const renderSelect = (group: Props["groups"][number]) => (
    <label key={group.key} className={styles.filterField} htmlFor={`inventory-filter-${group.key}`}>
      <span className={styles.filterLabel}>{group.title}</span>
      <select
        id={`inventory-filter-${group.key}`}
        name={`filter-${group.key}`}
        className={styles.selectControl}
        data-active={Boolean(selection[group.key]?.[0]) || undefined}
        value={selection[group.key]?.[0] ?? ""}
        onChange={(e) => onSelectFilter(group.key, e.target.value)}
      >
        <option value="">{"All"}</option>
        {group.options.map((opt) => (
          <option key={opt.id} value={opt.id}>{opt.label}</option>
        ))}
      </select>
    </label>
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApplyFilters();
  };

  return (
    <form className={styles.filterPanel} onSubmit={handleSubmit} aria-label={"Search and filter vehicles"}>
      <div className={styles.topControls}>
        <label className={styles.searchWrap} htmlFor="inventory-search">
          <span className="sr-only">{"Search vehicles"}</span>
          <input
            id="inventory-search"
            name="search"
            type="search"
            className={styles.searchInput}
            placeholder={"Search brand, model, fuel..."}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </label>

        <label className={styles.sortWrap} htmlFor="inventory-sort">
          <span>{"Sort:"}</span>
          <select id="inventory-sort" name="sort" value={sort} onChange={(e) => onSortChange(e.target.value as SortOption)} className={styles.selectControl}>
            <option value="newest">{"Newest First"}</option>
            <option value="price-asc">{"Price: Low to High"}</option>
            <option value="price-desc">{"Price: High to Low"}</option>
          </select>
        </label>

        <div className={styles.topActionGroup}>
          <Button type="submit" variant="primary" className={styles.rowActionBtn}>
            {"Submit"}
          </Button>
          <Button type="button" variant="secondary" className={styles.rowActionBtn} onClick={onClearAll} disabled={!hasDraftValues && activeCount === 0}>
            {"Clear Filters"}
          </Button>
          {moreGroups.length > 0 && (
            <button
              type="button"
              className={styles.moreFiltersBtn}
              aria-expanded={moreOpen}
              aria-controls="inventory-more-filters"
              onClick={() => setMoreOpen((prev) => !prev)}
            >
              {moreOpen ? "Less Filters" : "More Filters"}
              {moreActiveCount > 0 ? ` (${moreActiveCount})` : ""}
            </button>
          )}
          <button ref={filterBtnRef} type="button" className={styles.mobileFilterBtn} onClick={onOpenDrawer}>
            {`Filters${activeCount ? ` (${activeCount})` : ""}`}
          </button>
        </div>
      </div>

      {primaryGroups.length > 0 && <div className={styles.desktopFilters}>{primaryGroups.map(renderSelect)}</div>}
      {moreOpen && moreGroups.length > 0 && (
        <div id="inventory-more-filters" className={styles.moreFiltersGrid}>{moreGroups.map(renderSelect)}</div>
      )}

      {hasPendingChanges && (
        <div className={styles.filterStatusRow}>
          <p className={styles.pendingHint} role="status" aria-live="polite">
            {"Filter options updated. Click Submit to view matching cars."}
          </p>
        </div>
      )}
    </form>
  );
}
