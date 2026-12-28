import { useCallback, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Footer } from "../components/layout/Footer";
import { Nav } from "../components/layout/Nav";
import { Button } from "../components/ui/Button";
import type { CarListing } from "../data/cars";
import { SimilarCars } from "../features/vehicle-details/SimilarCars";
import { VehicleContactActions } from "../features/vehicle-details/VehicleContactActions";
import { VehicleGallery } from "../features/vehicle-details/VehicleGallery";
import { VehicleInformation } from "../features/vehicle-details/VehicleInformation";
import { VehicleSummary } from "../features/vehicle-details/VehicleSummary";
import styles from "./CarDetails.module.css";

type Props = {
  car: CarListing;
  onBackAllCars: () => void;
  onBackHome: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onSelectCar: (car: CarListing) => void;
  onOpenSellCar: () => void;
  onOpenFinance: () => void;
};

export function CarDetails({ car, onBackAllCars, onBackHome, onOpenSection, onSelectCar, onOpenSellCar, onOpenFinance }: Props) {
  const [isEnquiryExpanded, setIsEnquiryExpanded] = useState(false);
  const enquirySectionRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const shouldScrollOnExpandRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const isAvailable = car.status === "Available";

  const scrollToAndFocusEnquiry = useCallback(() => {
    enquirySectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    nameInputRef.current?.focus({ preventScroll: true });
  }, [prefersReducedMotion]);

  const handleEnquireNow = () => {
    if (!isAvailable) return;
    if (!isEnquiryExpanded) {
      shouldScrollOnExpandRef.current = true;
      setIsEnquiryExpanded(true);
      return;
    }
    scrollToAndFocusEnquiry();
  };

  const handleExpandComplete = useCallback(() => {
    if (!shouldScrollOnExpandRef.current) return;
    shouldScrollOnExpandRef.current = false;
    scrollToAndFocusEnquiry();
  }, [scrollToAndFocusEnquiry]);

  return (
    <div className={styles.page}>
      <Nav theme="light" activeRoute="car-detail" onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={onBackAllCars} onOpenSellCar={onOpenSellCar} onOpenFinance={onOpenFinance} />
      <main className={styles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <button type="button" onClick={onBackHome}>{"Home"}</button>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={onBackAllCars}>{"All Cars"}</button>
          <span aria-hidden="true">/</span>
          <span className={styles.crumbCurrent} aria-current="page">
            {car.year} {car.brand} {car.model}
          </span>
        </nav>

        <div className={styles.layout}>
          <div className={styles.leftCol}>
            <div className={styles.gallerySlot}>
              <VehicleGallery car={car} />
            </div>
            <div className={styles.specsSlot}>
              <VehicleInformation car={car} />
            </div>
            <div className={styles.similarSlot}>
              <SimilarCars currentCar={car} onSelectCar={onSelectCar} />
            </div>
          </div>
          <VehicleSummary car={car} onOpenFinance={onOpenFinance}>
            <VehicleContactActions
              car={car}
              onBackAllCars={onBackAllCars}
              onEnquireNow={isAvailable ? handleEnquireNow : undefined}
              isEnquiryExpanded={isEnquiryExpanded}
              enquirySectionRef={enquirySectionRef}
              nameInputRef={nameInputRef}
              onExpandComplete={handleExpandComplete}
            />
          </VehicleSummary>
        </div>
      </main>

      <Footer onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={onBackAllCars} onOpenSellCar={onOpenSellCar} onOpenFinance={onOpenFinance} />

      {(!isAvailable || !isEnquiryExpanded) && (
        <div className={styles.mobileBar} aria-label={"Quick enquiry action"}>
          {isAvailable ? (
            <Button variant="primary" fullWidth onClick={handleEnquireNow}>
              {"Enquire Now"}
            </Button>
          ) : (
            <Button variant="primary" fullWidth onClick={onBackAllCars}>
              {"View Available Cars"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
