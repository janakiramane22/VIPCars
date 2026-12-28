import { lazy, Suspense, useEffect, useState } from "react";
import { HomePage } from "../pages/HomePage";
import type { CarListing } from "../data/cars";
import { usePublicInventory } from "../context/PublicInventoryContext";
import { CarDetailFallback } from "../features/vehicle-details/CarDetailFallback";
import type { Selection } from "../features/inventory/filters";
import { parseHash, toHash, viewTitle, type View } from "../utils/routing";
import { scrollToSectionId, scrollToTop } from "../utils/scroll";

const AllCars = lazy(() => import("../pages/AllCarsPage").then((m) => ({ default: m.AllCars })));
const CarDetails = lazy(() => import("../pages/CarDetailsPage").then((m) => ({ default: m.CarDetails })));
const SellCar = lazy(() => import("../pages/SellCarPage").then((m) => ({ default: m.SellCar })));
const FinancePage = lazy(() => import("../pages/FinancePage").then((m) => ({ default: m.FinancePage })));

export function App() {
  const { findCarById, isLoading: isInventoryLoading, error: inventoryError, retry: retryInventory } =
    usePublicInventory();
  const [carIndex, setCarIndex] = useState(0);
  const [view, setView] = useState<View>(parseHash);
  const [initialFilters, setInitialFilters] = useState<Selection>({});
  const [pendingSection, setPendingSection] = useState<"about" | "why-us" | null>(null);

  const resolvedDetailCar =
    view.name === "car-detail" ? (view.car ?? findCarById(view.carId)) : null;
  const resolvedFinanceCar =
    view.name === "finance"
      ? (view.car ?? (view.carId ? findCarById(view.carId) : null))
      : null;

  useEffect(() => {
    const onHashChange = () => {
      setView(parseHash());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    document.title = viewTitle(view, resolvedDetailCar);
  }, [view, resolvedDetailCar]);

  useEffect(() => {
    if (view.name !== "home" || !pendingSection) return;
    const frame = requestAnimationFrame(() => {
      scrollToSectionId(pendingSection);
      setPendingSection(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [view.name, pendingSection]);

  function navigate(next: View) {
    const targetHash = toHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
      return;
    }
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const openAllCars = (preset?: Selection) => {
    setPendingSection(null);
    setInitialFilters(preset ?? {});
    navigate({ name: "all-cars" });
  };
  const openCarDetail = (car: CarListing) => {
    setPendingSection(null);
    navigate({ name: "car-detail", carId: car.id, car });
  };
  const openSellCar = () => {
    setPendingSection(null);
    navigate({ name: "sell-car" });
  };
  const openFinancePage = (car: CarListing | null) => {
    setPendingSection(null);
    navigate({ name: "finance", carId: car?.id ?? null, car });
  };
  const backHome = () => {
    setPendingSection(null);
    if (view.name === "home" && (window.location.hash === "#/" || !window.location.hash)) {
      scrollToTop();
      return;
    }
    navigate({ name: "home" });
  };
  const openHomeSection = (sectionId: "about" | "why-us") => {
    if (view.name === "home") {
      scrollToSectionId(sectionId);
      return;
    }
    setPendingSection(sectionId);
    navigate({ name: "home" });
  };

  return (
    <>
      <Suspense fallback={<p role="status">Loading…</p>}>
        {view.name === "all-cars" && (
          <AllCars initialSelection={initialFilters} onBackHome={backHome} onOpenSection={openHomeSection} onSelectCar={openCarDetail} onOpenSellCar={openSellCar} onOpenFinance={() => openFinancePage(null)} />
        )}
        {view.name === "car-detail" && (resolvedDetailCar ? (
          <CarDetails key={resolvedDetailCar.id} car={resolvedDetailCar} onBackAllCars={() => openAllCars()} onBackHome={backHome} onOpenSection={openHomeSection} onSelectCar={openCarDetail} onOpenSellCar={openSellCar} onOpenFinance={() => openFinancePage(resolvedDetailCar)} />
        ) : (
          <CarDetailFallback isLoading={isInventoryLoading} error={inventoryError} onRetry={retryInventory} onBrowseAll={() => openAllCars()} />
        ))}
        {view.name === "sell-car" && (
          <SellCar onBackHome={backHome} onOpenSection={openHomeSection} onViewAllCars={() => openAllCars()} onOpenFinance={() => openFinancePage(null)} />
        )}
        {view.name === "finance" && (
          <FinancePage initialCar={resolvedFinanceCar} onBackHome={backHome} onOpenSection={openHomeSection} onViewAllCars={() => openAllCars()} onOpenSellCar={openSellCar} />
        )}
      </Suspense>

      {view.name === "home" && (
        <HomePage
          carIndex={carIndex}
          onChangeCarIndex={setCarIndex}
          onBackHome={backHome}
          onOpenSection={openHomeSection}
          onViewAllCars={() => openAllCars()}
          onOpenSellCar={openSellCar}
          onOpenFinance={() => openFinancePage(null)}
          onSelectCar={openCarDetail}
        />
      )}
    </>
  );
}
