import { motion, useReducedMotion } from "motion/react";
import type { CarListing } from "../../data/cars";
import { BuyEnquiryFormBody } from "./BuyEnquiryFormBody";
import styles from "./BuyEnquirySection.module.css";

type Props = {
  car: CarListing;
  sectionRef: React.RefObject<HTMLDivElement | null>;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
  onExpandComplete?: () => void;
};

export function BuyEnquirySection({
  car,
  sectionRef,
  nameInputRef,
  onExpandComplete,
}: Props) {
  const prefersReduced = useReducedMotion();

  if (car.status !== "Available") {
    return null;
  }

  return (
    <motion.div
      id="buy-enquiry"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="buy-enquiry-heading"
      initial={
        prefersReduced
          ? { opacity: 1, height: "auto", y: 0 }
          : { opacity: 0, height: 0, y: 8 }
      }
      animate={{
        opacity: 1,
        height: "auto",
        y: 0,
        transition: {
          duration: prefersReduced ? 0 : 0.4,
          ease: [0.16, 1, 0.3, 1],
        },
      }}
      exit={
        prefersReduced
          ? { opacity: 0, transition: { duration: 0 } }
          : {
              opacity: 0,
              height: 0,
              transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
            }
      }
      onAnimationComplete={() => {
        if (onExpandComplete) onExpandComplete();
      }}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 id="buy-enquiry-heading" className={styles.heading}>
            Enquire about this car
          </h2>
          <p className={styles.supporting}>
            Interested in this vehicle? Share your details and our team will contact you.
          </p>
        </div>

        <BuyEnquiryFormBody key={car.id} car={car} nameInputRef={nameInputRef} />
      </div>
    </motion.div>
  );
}
