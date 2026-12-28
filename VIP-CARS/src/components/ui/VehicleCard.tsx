import { CarOutline } from "./CarOutline";
import { MechanicVerifiedBadge } from "./MechanicVerifiedBadge";
import { StatusBadge, type BadgeKind } from "./StatusBadge";
import type { CarListing } from "../../data/cars";
import styles from "./VehicleCard.module.css";

type Props = {
  car: CarListing;
  onSelect: (car: CarListing) => void;
  imageMode?: "cutout" | "photo";
};

export function VehicleCard({ car, onSelect, imageMode = "cutout" }: Props) {
  const statusKind: BadgeKind =
    car.status === "Sold" ? "sold" : car.status === "Reserved" ? "reserved" : "available";
  const statusLabel =
    car.status === "Sold"
      ? "Sold"
      : car.status === "Reserved"
        ? "Reserved"
        : "Available";

  return (
    <article className={styles.card}>
      <button type="button" className={styles.cardBtn} onClick={() => onSelect(car)}>
        <div className={styles.mediaStage}>
          <span className={styles.yearTag}>{car.year}</span>
          <StatusBadge kind={statusKind} label={statusLabel} className={styles.statusSlot} />

          {car.image ? (
            <img
              src={car.image}
              alt={`${car.year} ${car.brand} ${car.model} ${car.variant}`}
              className={imageMode === "photo" ? styles.photoImg : styles.cutoutImg}
            />
          ) : (
            <div className={styles.emptyMedia}>
              <CarOutline className={styles.carIcon} />
              <span className={styles.emptyLabel}>
                {"Photo coming soon"}
              </span>
            </div>
          )}
        </div>

        <div className={styles.body}>
          <h3 className={styles.title}>
            {car.brand} {car.model}
          </h3>
          <p className={styles.variant}>{car.variant}</p>
          <p className={styles.specs}>
            {car.km.toLocaleString("en-IN")} km · {car.fuel} · {car.transmission}
          </p>

          <div className={styles.footerRow}>
            <span className={styles.price}>{car.priceDisplay}</span>
            <span className={styles.ownership}>{car.ownership}</span>
          </div>
        </div>
      </button>
      <MechanicVerifiedBadge verified={car.isMechanicVerified === true} compact className={styles.mechanicSlot} />
    </article>
  );
}
