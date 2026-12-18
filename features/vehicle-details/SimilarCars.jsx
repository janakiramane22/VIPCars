import { VehicleCard } from "../../components/ui/VehicleCard";
import styles from "../../pages/CarDetails.module.css";
import { getSimilarCars } from "./galleryHelpers";

export function SimilarCars({ currentCar }) {
  const alternatives = getSimilarCars(currentCar);

  if (alternatives.length === 0) {
    return null;
  }

  return (
    <section className={styles.similarSection} aria-label="Similar available vehicles">
      <h2 className={styles.sectionTitle}>Similar Available Vehicles</h2>
      <div className={styles.similarGrid}>
        {alternatives.map((alt) => (
          <VehicleCard
            key={alt.id}
            id={alt.id}
            image={alt.image}
            brand={alt.brand}
            model={alt.model}
            variant={alt.variant}
            year={alt.year}
            km={alt.km}
            fuel={alt.fuel}
            transmission={alt.transmission}
            priceDisplay={alt.priceDisplay}
            ownership={alt.ownership}
            status={alt.status}
            imageMode="cutout"
          />
        ))}
      </div>
    </section>
  );
}
