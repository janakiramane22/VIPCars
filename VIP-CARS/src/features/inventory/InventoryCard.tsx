import { CarOutline } from "../../components/ui/CarOutline";
import type { CarListing } from "../../data/cars";
import styles from "../../pages/AllCars.module.css";

export function InventoryCard({ car, onSelectCar }: { car: CarListing; onSelectCar: (car: CarListing) => void }) {

  return (
    <article className={styles.card}>
      <button type="button" className={styles.cardBtn} onClick={() => onSelectCar(car)}>
        <div className={styles.mediaBox}>
          <span className={styles.yearBadge}>{car.year}</span>
          <span className={styles.statusBadge} data-sold={car.status === "Sold" || undefined}>
            <span className={styles.statusDot} aria-hidden="true" />
            {car.status === "Available" ? "Available" : car.status}
          </span>
          {car.image ? (
            <img src={car.image} alt={`${car.year} ${car.brand} ${car.model}`} className={styles.carImg} />
          ) : (
            <div className={styles.emptyMedia}>
              <CarOutline className={styles.carIcon} />
              <span className={styles.emptyLabel}>{"Photo coming soon"}</span>
            </div>
          )}
        </div>

        <div className={styles.cardBody}>
          <h2 className={styles.carTitle}>
            {car.brand} {car.model}
          </h2>
          <p className={styles.carVariant}>{car.variant}</p>
          <p className={styles.carSpecs}>
            {car.km.toLocaleString("en-IN")} km · {car.fuel} · {car.transmission}
          </p>

          <div className={styles.priceRow}>
            <span className={styles.price}>{car.priceDisplay}</span>
            <span className={styles.emi}>{car.ownership}</span>
          </div>
        </div>
      </button>
    </article>
  );
}
