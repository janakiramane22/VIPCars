import { usePublicSettings } from "../../context/PublicSettingsContext";
import { telHref } from "../../utils/contact";
import styles from "../../pages/SellCar.module.css";
import type { SellEnquiry } from "./useSellEnquiry";
import { EnquiryInput } from "../../components/ui/EnquiryInput";
import { buildSelectChoices } from "../../services/publicFormOptionsApi";

type Props = Pick<SellEnquiry, "form" | "errors" | "update" | "isIneligibleCategory" | "formOptions">;

export function VehicleFields({ form, errors, update, isIneligibleCategory, formOptions }: Props) {
  const { settings } = usePublicSettings();

  const categoryChoices = buildSelectChoices(
    formOptions.vehicleCategories,
    "vehicleCategories",
    form.category,
  );
  const fuelChoices = buildSelectChoices(
    formOptions.fuelTypes,
    "fuelTypes",
    form.fuel,
  );
  const transmissionChoices = buildSelectChoices(
    formOptions.transmissions,
    "transmissions",
    form.transmission,
  );
  const conditionChoices = buildSelectChoices(
    formOptions.vehicleConditions,
    "vehicleConditions",
    form.condition,
  );

  return (
    <>
      <h2 className={styles.sectionHeading}>
        {"Vehicle Details"}
      </h2>

      <div className={styles.formGrid}>
        <label htmlFor="sell-category" className={`${styles.field} ${styles.fullWidth}`}>
          <span className={styles.fieldLabel}>{"Vehicle Category"}</span>
          <select id="sell-category" name="category" value={form.category} onChange={update("category")}>
            {categoryChoices.map((choice) => (
              <option key={choice.canonicalValue} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>

        {isIneligibleCategory && (
          <div className={`${styles.eligibilityBanner} ${styles.fullWidth}`} role="alert">
            <strong>{"Category not eligible for online enquiry:"}</strong>{" "}
            {"VIP CARS currently evaluates private passenger cars only. Commercial vehicles, goods carriers, and two-wheelers are not eligible. Please call"}{" "}
            <a href={telHref(settings.primaryPhone)}>{settings.primaryPhone}</a>.
          </div>
        )}

        <EnquiryInput id="sell-brand" name="brand" label={"Brand *"} value={form.brand} onChange={update("brand")} placeholder={"e.g., Maruti Suzuki, Hyundai, Tata"} error={errors.brand} styles={styles} />
        <EnquiryInput id="sell-model" name="model" label={"Model *"} value={form.model} onChange={update("model")} placeholder={"e.g., Swift, Nexon, Creta"} error={errors.model} styles={styles} />
        <EnquiryInput id="sell-variant" name="variant" label={"Variant (Optional)"} value={form.variant} onChange={update("variant")} placeholder={"e.g., ZXi, Creative+, SX"} styles={styles} />
        <EnquiryInput id="sell-year" name="year" label={"Manufacturing Year *"} value={form.year} onChange={update("year")} placeholder={"e.g., 2021"} type="number" error={errors.year} styles={styles} />
        <EnquiryInput id="sell-km" name="km" label={"Kilometres Driven *"} value={form.km} onChange={update("km")} placeholder={"e.g., 34000"} type="number" error={errors.km} styles={styles} />

        <label htmlFor="sell-fuel" className={styles.field}>
          <span className={styles.fieldLabel}>{"Fuel Type (Optional)"}</span>
          <select id="sell-fuel" name="fuel" value={form.fuel} onChange={update("fuel")}>
            <option value="">{"Select fuel type"}</option>
            {fuelChoices.map((choice) => (
              <option key={choice.canonicalValue} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="sell-transmission" className={styles.field}>
          <span className={styles.fieldLabel}>{"Transmission (Optional)"}</span>
          <select id="sell-transmission" name="transmission" value={form.transmission} onChange={update("transmission")}>
            <option value="">{"Select transmission"}</option>
            {transmissionChoices.map((choice) => (
              <option key={choice.canonicalValue} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="sell-condition" className={styles.field} data-invalid={Boolean(errors.condition) || undefined}>
          <span className={styles.fieldLabel}>{"Vehicle Condition *"}</span>
          <select id="sell-condition" name="condition" value={form.condition} onChange={update("condition")}>
            {conditionChoices.map((choice) => (
              <option key={choice.canonicalValue} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
          {errors.condition && <span className={styles.errorText}>{errors.condition}</span>}
        </label>

        <EnquiryInput
          id="sell-expected-price"
          name="expectedPrice"
          label={"Expected Price in ₹ (Optional)"}
          value={form.expectedPrice}
          onChange={update("expectedPrice")}
          placeholder={"e.g., 6.5 lakh"}
          styles={styles}
        />

        <label htmlFor="sell-condition-disclosure" className={`${styles.field} ${styles.fullWidth}`}>
          <span className={styles.fieldLabel}>
            {"Vehicle Condition Disclosure (Optional)"}
          </span>
          <textarea
            id="sell-condition-disclosure"
            name="conditionDisclosure"
            rows={3}
            placeholder={"Mention any accidents, repainted panels, dents, warning lights, flood history, or mechanical issues..."}
            value={form.conditionDisclosure}
            onChange={update("conditionDisclosure")}
          />
        </label>
      </div>
    </>
  );
}
