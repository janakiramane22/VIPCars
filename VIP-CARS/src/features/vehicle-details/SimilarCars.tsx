import { usePublicInventory } from "../../context/PublicInventoryContext";
import { type CarListing } from "../../data/cars";
import { VehicleCard } from "../../components/ui/VehicleCard";
import styles from "../../pages/CarDetails.module.css";

export function SimilarCars({
  currentCar,
  onSelectCar,
}: {
  currentCar: CarListing;
  onSelectCar: (car: CarListing) => void;
}) {
  const { availableCars } = usePublicInventory();
  const others = availableCars.filter((car) => car.id !== currentCar.id);
  const matched = others.filter((car) => car.bodyType === currentCar.bodyType || car.fuel === currentCar.fuel);
  const alternatives = (matched.length >= 3 ? matched : [...matched, ...others.filter((c) => !matched.includes(c))]).slice(
    0,
    3,
  );

  if (!alternatives.length) return null;

  return (
    <section className={styles.similarSection} aria-label={"Similar available vehicles"}>
      <h2 className={styles.sectionTitle}>{"Similar Available Vehicles"}</h2>
      <div className={styles.similarGrid}>
        {alternatives.map((alt) => (
          <VehicleCard key={alt.id} car={alt} onSelect={onSelectCar} imageMode="cutout" />
        ))}
      </div>
    </section>
  );
}
