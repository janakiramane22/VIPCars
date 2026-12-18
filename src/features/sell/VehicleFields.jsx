import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import styles from "../../pages/SellCar.module.css";
import { PRIMARY_PHONE_HREF } from "../../utils/contact";
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  FUEL_OPTIONS,
  TRANSMISSION_OPTIONS,
} from "./sellForm";

export function VehicleFields({ form, errors, updateField, isExchange, isIneligibleCategory }) {
  return (
    <>
      <h2 className={styles.sectionHeading}>
        {isExchange ? "A. My Current Car" : "Vehicle Details"}
      </h2>

      <div className={styles.formGrid}>
        <div className={styles.fullWidth}>
          <Select
            id="sell-category"
            name="category"
            label="Vehicle Category"
            value={form.category}
            onChange={updateField("category")}
            options={CATEGORY_OPTIONS}
          />
        </div>

        {isIneligibleCategory && (
          <div className={`${styles.eligibilityBanner} ${styles.fullWidth}`} role="alert">
            <strong>Category not eligible for online enquiry:</strong> VIP CARS currently evaluates
            private passenger cars only. Commercial vehicles, goods carriers, and two-wheelers are
            not eligible. Please call <a href={PRIMARY_PHONE_HREF}>91506 14445</a>.
          </div>
        )}

        <Input
          id="sell-brand"
          name="brand"
          label="Brand"
          placeholder="e.g., Maruti Suzuki, Hyundai, Tata"
          required
          value={form.brand}
          onChange={updateField("brand")}
          error={errors.brand}
        />

        <Input
          id="sell-model"
          name="model"
          label="Model"
          placeholder="e.g., Swift, Nexon, Creta"
          required
          value={form.model}
          onChange={updateField("model")}
          error={errors.model}
        />

        <Input
          id="sell-variant"
          name="variant"
          label="Variant (Optional)"
          placeholder="e.g., ZXi, Creative+, SX"
          value={form.variant}
          onChange={updateField("variant")}
        />

        <Input
          id="sell-year"
          name="year"
          type="number"
          min={2000}
          max={2026}
          step={1}
          label="Manufacturing Year"
          placeholder="e.g., 2021"
          required
          value={form.year}
          onChange={updateField("year")}
          error={errors.year}
        />

        <Input
          id="sell-km"
          name="km"
          type="number"
          min={0}
          step={1}
          label="Kilometres Driven"
          placeholder="e.g., 34000"
          required
          value={form.km}
          onChange={updateField("km")}
          error={errors.km}
        />

        <Select
          id="sell-fuel"
          name="fuel"
          label="Fuel Type (Optional)"
          placeholder="Select fuel type"
          value={form.fuel}
          onChange={updateField("fuel")}
          options={FUEL_OPTIONS}
        />

        <Select
          id="sell-transmission"
          name="transmission"
          label="Transmission (Optional)"
          placeholder="Select transmission"
          value={form.transmission}
          onChange={updateField("transmission")}
          options={TRANSMISSION_OPTIONS}
        />

        <Select
          id="sell-condition"
          name="condition"
          label="Vehicle Condition"
          required
          value={form.condition}
          onChange={updateField("condition")}
          options={CONDITION_OPTIONS}
          error={errors.condition}
        />

        <Input
          id="sell-expected-price"
          name="expectedPrice"
          type="text"
          label={isExchange ? "Expected Value in ₹ (Optional)" : "Expected Price in ₹ (Optional)"}
          placeholder="e.g., 6.5 lakh"
          value={form.expectedPrice}
          onChange={updateField("expectedPrice")}
        />
      </div>
    </>
  );
}
