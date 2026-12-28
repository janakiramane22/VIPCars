import styles from "../../pages/FinancePage.module.css";
import type { FinanceEnquiry } from "./useFinanceEnquiry";
import { EnquiryInput } from "../../components/ui/EnquiryInput";
import { getFinanceConsentText } from "./financeApi";
import { buildSelectChoices } from "../../services/publicFormOptionsApi";
import { VehicleSearchField } from "./VehicleSearchField";

type Props = Pick<FinanceEnquiry, "form" | "errors" | "update" | "selectCar" | "selectedCar" | "formOptions">;

export function FinanceFields({ form, errors, update, selectCar, selectedCar, formOptions }: Props) {
  const tenureChoices = buildSelectChoices(
    formOptions.financeTenures,
    "financeTenures",
    form.tenureMonths,
  );
  const rateChoices = buildSelectChoices(
    formOptions.financeRates,
    "financeRates",
    form.interestRate,
  );
  const employmentChoices = buildSelectChoices(
    formOptions.employmentTypes,
    "employmentTypes",
    form.employmentType,
  );
  const incomeChoices = buildSelectChoices(
    formOptions.incomeRanges,
    "incomeRanges",
    form.incomeRange,
  );

  return (
    <div className={styles.formGrid}>
      <EnquiryInput id="finance-customer-name" name="customerName" autoComplete="name" label={"Customer Name *"} value={form.customerName} onChange={update("customerName")} placeholder={"Full name"} error={errors.customerName} styles={styles} />
      <EnquiryInput id="finance-phone" name="phone" autoComplete="tel" label={"Mobile Number *"} value={form.phone} onChange={update("phone")} placeholder={"10-digit mobile number"} type="tel" error={errors.phone} styles={styles} />

      <VehicleSearchField selectedCar={selectedCar} onSelectCar={selectCar} />

      {selectedCar?.status === "Sold" && (
        <div className={`${styles.warningBox} ${styles.fullWidth}`} role="status">
          {"Note: This vehicle is currently marked Sold. You can still submit a general finance enquiry or pick another available car."}
        </div>
      )}

      <EnquiryInput id="finance-vehicle-price" name="vehiclePrice" label={"Vehicle Price (Optional / Auto-filled)"} value={form.vehiclePrice} onChange={update("vehiclePrice")} placeholder={"e.g., 9.45 lakh"} styles={styles} />
      <EnquiryInput id="finance-down-payment" name="downPayment" label={"Down Payment Budget in ₹ Lakh (Optional)"} value={form.downPayment} onChange={update("downPayment")} placeholder={"e.g., 2.0"} styles={styles} />

      <label htmlFor="finance-tenure-months" className={styles.field}>
        <span className={styles.fieldLabel}>{"Preferred Loan Tenure (Optional)"}</span>
        <select id="finance-tenure-months" name="tenureMonths" value={form.tenureMonths} onChange={update("tenureMonths")}>
          {tenureChoices.map((choice) => (
            <option key={choice.canonicalValue} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="finance-interest-rate" className={styles.field}>
        <span className={styles.fieldLabel}>{"Illustrative Interest Rate (% p.a.)"}</span>
        <select id="finance-interest-rate" name="interestRate" value={form.interestRate} onChange={update("interestRate")}>
          {rateChoices.map((choice) => (
            <option key={choice.canonicalValue} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="finance-employment-type" className={styles.field}>
        <span className={styles.fieldLabel}>{"Employment Type (Optional)"}</span>
        <select id="finance-employment-type" name="employmentType" value={form.employmentType} onChange={update("employmentType")}>
          <option value="">{"Prefer not to say / Skip"}</option>
          {employmentChoices.map((choice) => (
            <option key={choice.canonicalValue} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="finance-income-range" className={`${styles.field} ${styles.fullWidth}`}>
        <span className={styles.fieldLabel}>{"Monthly Income Range (Optional)"}</span>
        <select id="finance-income-range" name="incomeRange" value={form.incomeRange} onChange={update("incomeRange")}>
          <option value="">{"Prefer not to say / Skip"}</option>
          {incomeChoices.map((choice) => (
            <option key={choice.canonicalValue} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      </label>

      <label htmlFor="finance-message" className={`${styles.field} ${styles.fullWidth}`}>
        <span className={styles.fieldLabel}>{"Additional Message (Optional)"}</span>
        <textarea id="finance-message" name="message" rows={3} placeholder={"Questions about EMI, documents, or preferred callback time..."} value={form.message} onChange={update("message")} />
      </label>

      <div className={`${styles.consentField} ${styles.fullWidth}`} data-invalid={Boolean(errors.consentAccepted) || undefined}>
        <label htmlFor="finance-consent" className={styles.consentLabel}>
          <input
            id="finance-consent"
            name="consentAccepted"
            type="checkbox"
            className={styles.consentCheckbox}
            checked={form.consentAccepted}
            onChange={update("consentAccepted")}
            aria-invalid={Boolean(errors.consentAccepted) || undefined}
          />
          <span>{getFinanceConsentText()}</span>
        </label>
        {errors.consentAccepted && <span className={styles.errorText}>{errors.consentAccepted}</span>}
      </div>
    </div>
  );
}
