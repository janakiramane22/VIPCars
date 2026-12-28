import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CarListing } from "../data/cars";
import { INVENTORY_UNAVAILABLE_MESSAGE, shouldUseDevFallback } from "../services/inventoryGuard";
import {
  fetchPublicVehicleFilters,
  fetchPublicVehicles,
  isPublicApiConfigured,
  type PublicVehicleFilterConfig,
} from "../services/publicVehicleApi";

type PublicInventoryState = {
  cars: CarListing[];
  availableCars: CarListing[];
  newArrivalCars: CarListing[];
  showroomCars: CarListing[];
  filterConfig: PublicVehicleFilterConfig | null;
  isLoading: boolean;
  error: string | null;
  isApiConfigured: boolean;
  retry: () => void;
  findCarById: (id: string) => CarListing | null;
};

const PublicInventoryContext = createContext<PublicInventoryState | null>(null);

const canUseDevFallback = shouldUseDevFallback({
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  isApiConfigured: isPublicApiConfigured,
  enableDevFallback: import.meta.env.VITE_ENABLE_DEV_FALLBACK,
});

export function PublicInventoryProvider({ children }: { children: ReactNode }) {
  const [cars, setCars] = useState<CarListing[]>([]);
  const [filterConfig, setFilterConfig] = useState<PublicVehicleFilterConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isPublicApiConfigured || canUseDevFallback);
  const [error, setError] = useState<string | null>(
    !isPublicApiConfigured && !canUseDevFallback ? INVENTORY_UNAVAILABLE_MESSAGE : null,
  );
  const [reloadTick, setReloadTick] = useState(0);

  const retry = useCallback(() => {
    if (!isPublicApiConfigured) return;
    setIsLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!isPublicApiConfigured) {
      if (import.meta.env.DEV && !import.meta.env.PROD && canUseDevFallback) {
        let cancelled = false;
        import("../data/devFallbackCars")
          .then((mod) => {
            if (cancelled) return;
            setCars(mod.DEV_FALLBACK_CARS);
            setIsLoading(false);
            setError(null);
          })
          .catch(() => {
            if (cancelled) return;
            setCars([]);
            setIsLoading(false);
            setError(INVENTORY_UNAVAILABLE_MESSAGE);
          });
        return () => { cancelled = true; };
      }
      return;
    }

    const controller = new AbortController();
    Promise.all([
      fetchPublicVehicles(controller.signal),
      fetchPublicVehicleFilters(controller.signal),
    ])
      .then(([items, filters]) => {
        setCars(items);
        setFilterConfig(filters);
        setIsLoading(false);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setCars([]);
        setFilterConfig(null);
        setIsLoading(false);
        setError(err instanceof Error ? err.message : INVENTORY_UNAVAILABLE_MESSAGE);
      });
    return () => controller.abort();
  }, [reloadTick]);

  const availableCars = useMemo(
    () => cars.filter((car) => car.status === "Available"),
    [cars],
  );

  const newArrivalCars = useMemo(
    () =>
      [...availableCars]
        .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
        .slice(0, 6),
    [availableCars],
  );

  const showroomCars = useMemo(
    () => availableCars.filter((car) => Boolean(car.image)),
    [availableCars],
  );

  const findCarById = useCallback((id: string) => availableCars.find((c) => c.id === id) ?? null, [availableCars]);

  const value = useMemo<PublicInventoryState>(
    () => ({
      cars,
      availableCars,
      newArrivalCars,
      showroomCars,
      filterConfig,
      isLoading,
      error,
      isApiConfigured: isPublicApiConfigured,
      retry,
      findCarById,
    }),
    [cars, availableCars, newArrivalCars, showroomCars, filterConfig, isLoading, error, retry, findCarById],
  );

  return (
    <PublicInventoryContext.Provider value={value}>
      {children}
    </PublicInventoryContext.Provider>
  );
}

export function usePublicInventory(): PublicInventoryState {
  const ctx = useContext(PublicInventoryContext);
  if (!ctx) {
    throw new Error("usePublicInventory must be used within PublicInventoryProvider.");
  }
  return ctx;
}
