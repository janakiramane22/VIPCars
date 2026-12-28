import { usePublicInventory } from "../../context/PublicInventoryContext";

export function InventoryOptions() {
  const { availableCars } = usePublicInventory();
  return availableCars.map((car) => (
    <option key={car.id} value={car.id}>
      {car.year} {car.brand} {car.model} {car.variant} — {car.priceDisplay}
    </option>
  ));
}
