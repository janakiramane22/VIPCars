import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { type CarListing } from "../data/cars";
import { Nav } from "../components/layout/Nav";
import { Footer } from "../components/layout/Footer";
import { Button } from "../components/ui/Button";
import { FooterReveal } from "../components/ui/FooterReveal";
import { VehicleCard } from "../components/ui/VehicleCard";
import { usePublicInventory } from "../context/PublicInventoryContext";
import { usePublicSettings } from "../context/PublicSettingsContext";
import { telHref } from "../utils/contact";
import { revealProps } from "../utils/motion";
import { ActiveFilterChips } from "../features/inventory/ActiveFilterChips";
import { FilterPanel } from "../features/inventory/FilterPanel";
import { MobileFilterDrawer } from "../features/inventory/MobileFilterDrawer";
import { PaginationControls } from "../features/inventory/PaginationControls";
import type { Selection } from "../features/inventory/filters";
import { useInventoryFilters } from "../features/inventory/useInventoryFilters";
import { scrollToSectionId } from "../utils/scroll";
import styles from "./AllCars.module.css";

type Props = {
  initialSelection?: Selection;
  onBackHome: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onSelectCar: (car: CarListing) => void;
  onOpenSellCar?: () => void;
  onOpenFinance?: () => void;
};

export function AllCars({ initialSelection, onBackHome, onOpenSection, onSelectCar, onOpenSellCar, onOpenFinance }: Props) {
  const { availableCars, isLoading, error, retry } = usePublicInventory();
  const { settings } = usePublicSettings();
  const prefersReduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const filters = useInventoryFilters(initialSelection);

  const closeDrawer = () => {
    setDrawerOpen(false);
    requestAnimationFrame(() => filterBtnRef.current?.focus());
  };

  const handleApply = () => {
    filters.applyFilters();
    setDrawerOpen(false);
  };

  const handlePageChange = (page: number) => {
    filters.setCurrentPage(page);
    scrollToSectionId("inventory-results");
  };

  return (
    <div className={styles.page}>
      <Nav theme="light" activeRoute="all-cars" onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={filters.clearAll} onOpenSellCar={onOpenSellCar} onOpenFinance={onOpenFinance} />
      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <button type="button" className={styles.backLink} onClick={onBackHome}>
            {"← Back to Home"}
          </button>
          <h1 className={styles.title}>{"All Available Cars"}</h1>
          <p className={styles.subtitle}>
            {`Browse ${availableCars.length} currently available vehicles at our Gandhipuram, Coimbatore showroom.`}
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
          hasDraftValues={filters.draftCount > 0 || filters.draftSort !== "newest"}
          hasPendingChanges={filters.hasPendingChanges}
          onApplyFilters={handleApply}
          onClearAll={filters.clearAll}
          filterBtnRef={filterBtnRef}
          onOpenDrawer={() => setDrawerOpen(true)}
        />

        <div id="inventory-results" className={styles.statusBar}>
          <p className={styles.resultCount} role="status" aria-live="polite">
            {"Showing"} <strong>{filters.filteredCars.length}</strong> {"of"} {availableCars.length}{" "}
            {"available cars"}
          </p>
          <ActiveFilterChips search={filters.appliedSearch} activeChips={filters.activeChips} onRemoveSearch={filters.removeAppliedSearch} onRemoveFilter={filters.removeAppliedFilter} onClearAll={filters.clearAll} />
        </div>

        <div className={styles.resultsRegion}>
          {isLoading ? (
            <motion.div className={styles.emptyState} role="status" {...revealProps(prefersReduced, 8)}>
              <h2 className={styles.emptyTitle}>{"Loading available cars…"}</h2>
              <p className={styles.emptyText}>{"Fetching the latest vehicle inventory from our showroom."}</p>
            </motion.div>
          ) : error ? (
            <motion.div className={styles.emptyState} role="alert" {...revealProps(prefersReduced, 8)}>
              <h2 className={styles.emptyTitle}>{"Unable to load vehicles"}</h2>
              <p className={styles.emptyText}>{error}</p>
              <Button variant="primary" onClick={retry}>{"Retry"}</Button>
            </motion.div>
          ) : availableCars.length === 0 ? (
            <motion.div className={styles.emptyState} role="status" {...revealProps(prefersReduced, 8)}>
              <h2 className={styles.emptyTitle}>{"No vehicles are currently available"}</h2>
              <p className={styles.emptyText}>{"All listed showroom vehicles are currently reserved or sold. Call our showroom for upcoming stock."}</p>
              <div className={styles.emptyActions}><Button variant="secondary" href={telHref(settings.primaryPhone)}>{"Call"}</Button></div>
            </motion.div>
          ) : filters.filteredCars.length === 0 ? (
            <motion.div className={styles.emptyState} role="status" {...revealProps(prefersReduced, 8)}>
              <h2 className={styles.emptyTitle}>{"No matching vehicles found"}</h2>
              <p className={styles.emptyText}>
                {"No cars match your selected filters. Try changing your search criteria."}
              </p>
              <div className={styles.emptyActions}>
                <Button variant="primary" onClick={filters.clearAll}>{"Clear Filters"}</Button>
                <Button variant="secondary" href={telHref(settings.primaryPhone)}>{"Call"}</Button>
              </div>
            </motion.div>
          ) : (
            <>
              <h2 className="sr-only">{"Available vehicles"}</h2>
              <div className={styles.grid}>
                {filters.paginatedCars.map((car) => <VehicleCard key={car.id} car={car} onSelect={onSelectCar} imageMode="cutout" />)}
              </div>
              <PaginationControls currentPage={filters.currentPage} totalPages={filters.totalPages} onPageChange={handlePageChange} />
            </>
          )}
        </div>
      </main>

      <MobileFilterDrawer open={drawerOpen} groups={filters.draftGroups} selection={filters.draftSelection} activeCount={filters.draftCount || filters.appliedCount} onToggle={filters.toggleDraft} onApply={handleApply} onClearAll={filters.clearAll} onClose={closeDrawer} />
      <FooterReveal>
        <Footer onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={filters.clearAll} onOpenSellCar={onOpenSellCar} onOpenFinance={onOpenFinance} />
      </FooterReveal>
    </div>
  );
}
