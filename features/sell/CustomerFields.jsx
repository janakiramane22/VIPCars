import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import styles from "../../pages/SellCar.module.css";
import { CONTACT_METHOD_OPTIONS } from "./sellForm";

export function CustomerFields({ form, errors, updateField, isExchange }) {
  return (
    <div className={styles.sectionBlock}>
      <h2 className={styles.sectionHeading}>
        {isExchange ? "C. Customer Details" : "Contact Details"}
      </h2>

      <div className={styles.formGrid}>
        <Input
          id="sell-customer-name"
          name="ownerName"
          autoComplete="name"
          label="Customer Name"
          placeholder="Full name"
          required
          value={form.ownerName}
          onChange={updateField("ownerName")}
          error={errors.ownerName}
        />

        <Input
          id="sell-customer-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          label="Mobile Number"
          placeholder="10-digit mobile number"
          required
          value={form.phone}
          onChange={updateField("phone")}
          error={errors.phone}
        />

        <Select
          id="sell-contact-method"
          name="contactMethod"
          label="Preferred Contact Method"
          value={form.contactMethod}
          onChange={updateField("contactMethod")}
          options={CONTACT_METHOD_OPTIONS}
        />

        <Input
          id="sell-customer-city"
          name="city"
          label="City / Location (Optional)"
          placeholder="e.g., Coimbatore, Erode"
          value={form.city}
          onChange={updateField("city")}
        />

        <div className={styles.fullWidth}>
          <Textarea
            id="sell-customer-notes"
            name="notes"
            rows={3}
            label="Additional Message (Optional)"
            placeholder="Any service history, ownership details, or preferred inspection time..."
            value={form.notes}
            onChange={updateField("notes")}
          />
        </div>
      </div>
    </div>
  );
}
