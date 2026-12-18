import { Input } from "../../components/ui/Input";
import { InventoryOptions } from "../../components/ui/InventoryOptions";
import { Select } from "../../components/ui/Select";
import styles from "../../pages/SellCar.module.css";

export function ExchangeFields({ form, errors, updateField }) {
  return (
    <div className={styles.sectionBlock}>
      <h2 className={styles.sectionHeading}>B. Car I Want (Optional)</h2>
      <p className={styles.sectionSub}>
        Select a car from our inventory or describe what you are looking for. You can also continue
        without choosing a specific car.
      </p>

      <div className={styles.formGrid}>
        <div className={styles.fullWidth}>
          <Select
            id="sell-exchange-vehicle"
            name="selectedVehicleId"
            label="Selected VIP CARS Vehicle (Optional)"
            value={form.selectedVehicleId}
            onChange={updateField("selectedVehicleId")}
            error={errors.selectedVehicleId}
          >
            <option value="">No specific car selected yet</option>
            <InventoryOptions />
          </Select>
        </div>

        <Input
          id="sell-interested-brand"
          name="interestedBrand"
          label="Interested Brand (Optional)"
          placeholder="e.g., Hyundai, Tata, Toyota"
          value={form.interestedBrand}
          onChange={updateField("interestedBrand")}
        />

        <Input
          id="sell-interested-model"
          name="interestedModel"
          label="Interested Model (Optional)"
          placeholder="e.g., Creta, Nexon, Innova"
          value={form.interestedModel}
          onChange={updateField("interestedModel")}
        />

        <div className={styles.fullWidth}>
          <Input
            id="sell-preferred-budget"
            name="preferredBudget"
            label="Preferred Budget (Optional)"
            placeholder="e.g., ₹10 – ₹14 lakh"
            value={form.preferredBudget}
            onChange={updateField("preferredBudget")}
          />
        </div>
      </div>
    </div>
  );
}
