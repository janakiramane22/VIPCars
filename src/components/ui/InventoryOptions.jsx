import { getAvailableVehicles } from "../../services/vehicleService";

export function InventoryOptions() {
  return getAvailableVehicles().map((car) => (
    <option key={car.id} value={car.id}>
      {car.year} {car.brand} {car.model} {car.variant} — {car.priceDisplay}
    </option>
  ));
}
