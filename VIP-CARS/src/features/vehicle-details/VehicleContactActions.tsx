import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "../../components/ui/Button";
import type { CarListing } from "../../data/cars";
import styles from "../../pages/CarDetails.module.css";
import { BuyEnquirySection } from "./BuyEnquirySection";

type Props = {
  car: CarListing;
  onBackAllCars: () => void;
  onEnquireNow?: () => void;
  isEnquiryExpanded?: boolean;
  enquirySectionRef?: React.RefObject<HTMLDivElement | null>;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
  onExpandComplete?: () => void;
};

export function VehicleContactActions({
  car,
  onBackAllCars,
  onEnquireNow,
  isEnquiryExpanded = false,
  enquirySectionRef,
  nameInputRef,
  onExpandComplete,
}: Props) {
  const prefersReduced = useReducedMotion();

  if (car.status !== "Available") {
    return (
      <div className={styles.ctaStack}>
        <Button variant="primary" fullWidth onClick={onBackAllCars}>
          {"View Available Cars"}
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.ctaStack}>
      <AnimatePresence initial={false}>
        {!isEnquiryExpanded && onEnquireNow && (
          <motion.div
            key="enquire-now-cta"
            style={{ overflow: "hidden" }}
            initial={
              prefersReduced
                ? { opacity: 1, height: "auto" }
                : { opacity: 0, height: 0 }
            }
            animate={{
              opacity: 1,
              height: "auto",
              transition: {
                duration: prefersReduced ? 0 : 0.35,
                ease: [0.16, 1, 0.3, 1],
              },
            }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    height: 0,
                    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
                  }
            }
          >
            <Button
              variant="primary"
              fullWidth
              aria-expanded={false}
              aria-controls="buy-enquiry"
              onClick={onEnquireNow}
            >
              {"Enquire Now"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {isEnquiryExpanded && enquirySectionRef && nameInputRef && (
          <BuyEnquirySection
            car={car}
            sectionRef={enquirySectionRef}
            nameInputRef={nameInputRef}
            onExpandComplete={onExpandComplete}
          />
        )}
      </AnimatePresence>

      <Button variant="ghost" fullWidth onClick={onBackAllCars}>
        {"← Back to All Cars"}
      </Button>
    </div>
  );
}
