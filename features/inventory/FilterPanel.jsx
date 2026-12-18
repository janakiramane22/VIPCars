import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import styles from "../../pages/AllCars.module.css";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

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
}) {
  function handleSubmit(event) {
    event.preventDefault();
    onApplyFilters();
  }

  return (
    <form className={styles.filterPanel} onSubmit={handleSubmit} aria-label="Search and filter vehicles">
      <div className={styles.topControls}>
        <div className={styles.searchWrap}>
          <label className="sr-only" htmlFor="inventory-search">
            Search vehicles
          </label>
          <Input
            id="inventory-search"
            name="search"
            type="search"
            placeholder="Search brand, model, fuel..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>

        <button
          ref={filterBtnRef}
          type="button"
          className={styles.mobileFilterBtn}
          onClick={onOpenDrawer}
        >
          {activeCount ? `Filters (${activeCount})` : "Filters"}
        </button>

        <div className={styles.sortWrap}>
          <label htmlFor="inventory-sort" className={styles.sortLabel}>
            Sort:
          </label>
          <Select
            id="inventory-sort"
            name="sort"
            fullWidth={false}
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      <div className={styles.desktopFilters}>
        {groups.map((group) => {
          const selectedValues = selection[group.key] ?? [];
          const isMulti = selectedValues.length > 1;
          const selectValue = isMulti ? "__multi__" : (selectedValues[0] ?? "");

          const options = [
            { value: "", label: "All" },
            ...(isMulti
              ? [
                  {
                    value: "__multi__",
                    label: `${selectedValues.length} selected (${selectedValues.join(", ")})`,
                    disabled: true,
                  },
                ]
              : []),
            ...group.options.map((opt) => ({ value: opt.id, label: opt.label })),
          ];

          return (
            <div key={group.key} className={styles.filterField}>
              <Select
                id={`inventory-filter-${group.key}`}
                name={`filter-${group.key}`}
                label={group.title}
                value={selectValue}
                onChange={(event) => onSelectFilter(group.key, event.target.value)}
                options={options}
              />
            </div>
          );
        })}
      </div>

      <div className={styles.filterActions}>
        <div className={styles.filterActionBtns}>
          <Button type="submit" variant="primary">
            Submit
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onClearAll}
            disabled={!hasDraftValues && activeCount === 0}
          >
            Clear Filters
          </Button>
        </div>

        {hasPendingChanges && (
          <p className={styles.pendingHint} role="status" aria-live="polite">
            Filter options updated. Click Submit to view matching cars.
          </p>
        )}
      </div>
    </form>
  );
}
