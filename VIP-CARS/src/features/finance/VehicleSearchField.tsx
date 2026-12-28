import { useEffect, useMemo, useRef, useState } from "react";
import { usePublicInventory } from "../../context/PublicInventoryContext";
import type { CarListing } from "../../data/cars";
import styles from "../../pages/FinancePage.module.css";

type Props = { selectedCar?: CarListing; onSelectCar: (car: CarListing | null) => void };

export function VehicleSearchField({ selectedCar, onSelectCar }: Props) {
  const { availableCars, isLoading, error, retry } = usePublicInventory();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return availableCars;
    return availableCars.filter((car) =>
      `${car.year} ${car.brand} ${car.model} ${car.variant}`.toLowerCase().includes(q),
    );
  }, [availableCars, query]);

  function handlePick(car: CarListing) {
    onSelectCar(car);
    setQuery("");
    setOpen(false);
    setActiveIndex(-1);
  }

  function handleClear() {
    onSelectCar(null);
    setQuery("");
    setOpen(true);
    setActiveIndex(-1);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") { setOpen(false); return; }
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { setOpen(true); return; }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev + 1) % matches.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev <= 0 ? matches.length - 1 : prev - 1) : -1));
    } else if (e.key === "Enter" && open && activeIndex >= 0 && matches[activeIndex]) {
      e.preventDefault();
      handlePick(matches[activeIndex]);
    }
  }

  return (
    <div ref={wrapRef} className={`${styles.field} ${styles.fullWidth} ${styles.searchWrap}`}>
      <label htmlFor="finance-selected-car" className={styles.fieldLabel}>
        {"Interested Vehicle (Optional)"}
      </label>

      {selectedCar ? (
        <div className={styles.selectedVehicleBox}>
          <span className={styles.selectedVehicleText}>
            <strong>{selectedCar.year} {selectedCar.brand} {selectedCar.model}</strong>
            {selectedCar.variant ? ` ${selectedCar.variant}` : ""}
            {selectedCar.priceDisplay ? ` · ${selectedCar.priceDisplay}` : ""}
          </span>
          <button type="button" className={styles.clearVehicleBtn} onClick={handleClear} aria-label={"Remove or change selected vehicle"}>
            {"Change"}
          </button>
        </div>
      ) : (
        <div className={styles.searchInputWrap}>
          <input
            ref={inputRef}
            id="finance-selected-car"
            name="selectedCarSearch"
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="finance-vehicle-listbox"
            aria-autocomplete="list"
            autoComplete="off"
            placeholder={"Search by vehicle name, brand or model..."}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); setActiveIndex(-1); }}
            onKeyDown={handleKeyDown}
          />
        </div>
      )}

      {!selectedCar && open && (
        <div id="finance-vehicle-listbox" role="listbox" className={styles.searchDropdown}>
          {isLoading && <div className={styles.searchState}>{"Loading vehicles…"}</div>}
          {!isLoading && error && (
            <div className={styles.searchState}>
              <span>{error}</span>{" "}
              <button type="button" className={styles.retryLink} onClick={retry}>{"Retry"}</button>
            </div>
          )}
          {!isLoading && !error && matches.length === 0 && (
            <div className={styles.searchState}>{"No vehicles found"}</div>
          )}
          {!isLoading && !error && matches.map((car, idx) => (
            <button
              key={car.id}
              type="button"
              role="option"
              aria-selected={idx === activeIndex}
              data-active={idx === activeIndex || undefined}
              className={styles.searchOption}
              onClick={() => handlePick(car)}
            >
              <span className={styles.searchOptionTitle}>
                {car.brand} {car.model}{car.variant ? ` · ${car.variant}` : ""}
              </span>
              <span className={styles.searchOptionMeta}>
                {car.year}{car.priceDisplay ? ` · ${car.priceDisplay}` : ""}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
