import { useNavigate } from "react-router-dom";
import { getNewArrivalVehicles } from "../../services/vehicleService";
import { Button } from "../ui/Button";
import { VehicleCard } from "../ui/VehicleCard";
import styles from "./NewArrivals.module.css";

const NEW_ARRIVAL_CARS = getNewArrivalVehicles();

export function NewArrivals() {
  const navigate = useNavigate();

  return (
    <section id="cars" className={styles.section} aria-label="New arrivals">
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>RECENTLY ADDED</span>
            <h2 className={styles.title}>New arrivals in Coimbatore</h2>
          </div>

          <Button variant="secondary" onClick={() => navigate("/cars")}>
            View All Cars
          </Button>
        </div>

        {NEW_ARRIVAL_CARS.length === 0 ? (
          <div className={styles.emptyBox}>
            <p>
              No new arrivals are listed right now. Call 91506 14445 or message on WhatsApp for
              upcoming stock.
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {NEW_ARRIVAL_CARS.map((car) => (
              <VehicleCard
                key={car.id}
                id={car.id}
                image={car.image}
                brand={car.brand}
                model={car.model}
                variant={car.variant}
                year={car.year}
                km={car.km}
                fuel={car.fuel}
                transmission={car.transmission}
                priceDisplay={car.priceDisplay}
                ownership={car.ownership}
                status={car.status}
                imageMode="cutout"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
