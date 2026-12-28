import { motion, useReducedMotion } from "motion/react";
import { usePublicInventory } from "../../context/PublicInventoryContext";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { scrollRevealProps } from "../../utils/motion";
import { type CarListing } from "../../data/cars";
import { Button } from "../ui/Button";
import { VehicleCard } from "../ui/VehicleCard";
import styles from "./NewArrivals.module.css";

type Props = {
  onViewAllCars: () => void;
  onSelectCar: (car: CarListing) => void;
};

export function NewArrivals({ onViewAllCars, onSelectCar }: Props) {
  const { newArrivalCars, isLoading, error, retry } = usePublicInventory();
  const { settings } = usePublicSettings();
  const phone = settings.primaryPhone || "91506 14445";
  const prefersReduced = useReducedMotion();

  return (
    <section id="cars" className={styles.section} aria-label={"New arrivals"}>
      <motion.div className={styles.inner} {...scrollRevealProps(prefersReduced)}>
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>{"RECENTLY ADDED"}</span>
            <h2 className={styles.title}>{"New arrivals in Coimbatore"}</h2>
          </div>

          <Button variant="secondary" onClick={onViewAllCars}>
            {"View All Cars →"}
          </Button>
        </div>

        {isLoading ? (
          <div className={styles.emptyBox} role="status">
            <p>{"Loading new arrivals…"}</p>
          </div>
        ) : error ? (
          <div className={styles.emptyBox} role="alert">
            <p>{error}</p>
            <div style={{ marginTop: "12px" }}>
              <Button variant="secondary" onClick={retry}>
                {"Retry"}
              </Button>
            </div>
          </div>
        ) : newArrivalCars.length === 0 ? (
          <div className={styles.emptyBox}>
            <p>
              {`No new arrivals are listed right now. Call ${phone} or message on WhatsApp for upcoming stock.`}
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {newArrivalCars.map((car, idx) => (
              <motion.div
                key={car.id}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: prefersReduced ? 0 : 0.28, delay: prefersReduced ? 0 : idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <VehicleCard car={car} onSelect={onSelectCar} imageMode="cutout" />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
