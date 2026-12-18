import { AVAILABLE_CARS } from "../../data/cars";

export function InventoryOptions() {
  return AVAILABLE_CARS.map((car) => (
    <option key={car.id} value={car.id}>
      {car.year} {car.brand} {car.model} {car.variant} — {car.priceDisplay}
    </option>
  ));
}
