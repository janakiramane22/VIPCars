import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { VehicleCard } from "../components/ui/VehicleCard";
import { getAvailableVehicles } from "../services/vehicleService";

const AVAILABLE_CARS = getAvailableVehicles();
import { ActiveFilterChips } from "../features/inventory/ActiveFilterChips";
import { FilterPanel } from "../features/inventory/FilterPanel";
import { MobileFilterDrawer } from "../features/inventory/MobileFilterDrawer";
import { useInventoryFilters } from "../features/inventory/useInventoryFilters";
import { PRIMARY_PHONE_HREF } from "../utils/contact";
import styles from "./AllCars.module.css";

export function AllCarsPage() {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const filterBtnRef = useRef(null);
  const filters = useInventoryFilters();

  const hasClearableState =
    filters.draftCount > 0 ||
    filters.appliedCount > 0 ||
    filters.draftSort !== "newest" ||
    filters.appliedSort !== "newest";

  function closeDrawer() {
    setDrawerOpen(false);
    requestAnimationFrame(() => filterBtnRef.current?.focus());
  }

  function handleApply() {
    const wasDrawerOpen = drawerOpen;
    filters.applyFilters();
    setDrawerOpen(false);
    if (wasDrawerOpen) {
      requestAnimationFrame(() => filterBtnRef.current?.focus());
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <button
          type="button"
          className={styles.backLink}
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>
        <h1 className={styles.title}>All Available Cars</h1>
        <p className={styles.subtitle}>
          Browse {AVAILABLE_CARS.length} currently available vehicles at our Gandhipuram, Coimbatore
          showroom.
        </p>
      </div>

      <FilterPanel
        search={filters.draftSearch}
        onSearchChange={filters.setDraftSearch}
        sort={filters.draftSort}
        onSortChange={filters.setDraftSort}
        groups={filters.draftGroups}
        selection={filters.draftSelection}
        onSelectFilter={filters.selectSingleDraft}
        activeCount={filters.draftCount}
        hasDraftValues={hasClearableState}
        hasPendingChanges={filters.hasPendingChanges}
        onApplyFilters={handleApply}
        onClearAll={filters.clearAll}
        filterBtnRef={filterBtnRef}
        onOpenDrawer={() => setDrawerOpen(true)}
      />

      <div className={styles.statusBar}>
        <p className={styles.resultCount} role="status" aria-live="polite">
          Showing <strong>{filters.filteredCars.length}</strong> of {AVAILABLE_CARS.length} available
          cars
        </p>
        <ActiveFilterChips
          search={filters.appliedSearch}
          activeChips={filters.activeChips}
          onRemoveSearch={filters.removeAppliedSearch}
          onRemoveFilter={filters.removeAppliedFilter}
          onClearAll={filters.clearAll}
        />
      </div>

      <div className={styles.resultsRegion}>
        {filters.filteredCars.length === 0 ? (
          <div className={styles.emptyState} role="status">
            <h2 className={styles.emptyTitle}>No matching vehicles found</h2>
            <p className={styles.emptyText}>
              No cars match your selected filters. Try changing your search criteria.
            </p>
            <div className={styles.emptyActions}>
              <Button variant="primary" onClick={filters.clearAll}>
                Clear Filters
              </Button>
              <Button variant="secondary" href={PRIMARY_PHONE_HREF}>
                Call
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="sr-only">Available vehicles</h2>
            <div className={styles.grid}>
              {filters.filteredCars.map((car) => (
                <VehicleCard
                  key={car.id}
                  id={car.id}
                  image={car.image}
                  brand={car.brand}
                  model={car.model}
                  variant={car.variant}
                  year={car.year}
                  km={car.km}
                  fuel={car.fuel}
                  transmission={car.transmission}
                  priceDisplay={car.priceDisplay}
                  ownership={car.ownership}
                  status={car.status}
                  isMechanicVerified={car.isMechanicVerified}
                  imageMode="cutout"
                />
              ))}
            </div>
          </>
        )}
      </div>

      <MobileFilterDrawer
        open={drawerOpen}
        groups={filters.draftGroups}
        selection={filters.draftSelection}
        hasClearableState={hasClearableState}
        onToggle={filters.toggleDraft}
        onApply={handleApply}
        onClearAll={filters.clearAll}
        onClose={closeDrawer}
      />
    </div>
  );
}
