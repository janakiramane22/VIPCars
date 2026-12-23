import { Input } from "../../components/ui/Input";
import { InventoryOptions } from "../../components/ui/InventoryOptions";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import styles from "../../pages/FinancePage.module.css";
import {
  EMPLOYMENT_OPTIONS,
  INCOME_RANGE_OPTIONS,
  INTEREST_RATE_OPTIONS,
  TENURE_OPTIONS,
} from "./financeHelpers";

export function FinanceFields({ form, errors, updateField, handleSelectCar }) {
  return (
    <div className={styles.formGrid}>
      <Input
        id="finance-customer-name"
        name="customerName"
        label="Customer Name"
        placeholder="Full name"
        autoComplete="name"
        required
        value={form.customerName}
        onChange={updateField("customerName")}
        error={errors.customerName}
      />

      <Input
        id="finance-phone"
        name="phone"
        label="Mobile Number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="10-digit mobile number"
        required
        value={form.phone}
        onChange={updateField("phone")}
        error={errors.phone}
      />

      <Select
        id="finance-selected-car"
        name="selectedCarId"
        label="Interested Vehicle (Optional)"
        value={form.selectedCarId}
        onChange={handleSelectCar}
        error={errors.selectedCarId}
        className={styles.fullWidth}
        helperText="Selecting an available car auto-fills its listed price in ₹ Lakh."
      >
        <option value="">General finance enquiry (no car selected yet)</option>
        <InventoryOptions />
      </Select>

      <Input
        id="finance-vehicle-price"
        name="vehiclePrice"
        label="Vehicle Price in ₹ Lakh (Optional)"
        inputMode="decimal"
        placeholder="e.g., 9.45"
        value={form.vehiclePrice}
        onChange={updateField("vehiclePrice")}
        error={errors.vehiclePrice}
      />

      <Input
        id="finance-down-payment"
        name="downPayment"
        label="Down Payment in ₹ Lakh (Optional)"
        inputMode="decimal"
        placeholder="e.g., 2.0"
        value={form.downPayment}
        onChange={updateField("downPayment")}
        error={errors.downPayment}
      />

      <Select
        id="finance-tenure-months"
        name="tenureMonths"
        label="Preferred Loan Tenure"
        options={TENURE_OPTIONS}
        value={form.tenureMonths}
        onChange={updateField("tenureMonths")}
        error={errors.tenureMonths}
      />

      <Select
        id="finance-interest-rate"
        name="interestRate"
        label="Illustrative Interest Rate (% p.a.)"
        options={INTEREST_RATE_OPTIONS}
        value={form.interestRate}
        onChange={updateField("interestRate")}
        error={errors.interestRate}
        helperText="Illustrative assumption only — not an actual dealership finance offer."
      />

      <Select
        id="finance-employment-type"
        name="employmentType"
        label="Employment Type (Optional)"
        options={EMPLOYMENT_OPTIONS}
        value={form.employmentType}
        onChange={updateField("employmentType")}
      />

      <Select
        id="finance-income-range"
        name="incomeRange"
        label="Monthly Income Range (Optional)"
        options={INCOME_RANGE_OPTIONS}
        value={form.incomeRange}
        onChange={updateField("incomeRange")}
      />

      <Textarea
        id="finance-message"
        name="message"
        label="Additional Message (Optional)"
        rows={3}
        placeholder="Questions about EMI, documents, or preferred callback time..."
        value={form.message}
        onChange={updateField("message")}
        className={styles.fullWidth}
        helperText="Do not enter Aadhaar, PAN, bank account numbers, or passwords. Optional employment and income details are kept for your reference only and are not included in the prepared WhatsApp message."
      />
    </div>
  );
}
