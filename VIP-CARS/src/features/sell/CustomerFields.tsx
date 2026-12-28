import styles from "../../pages/SellCar.module.css";
import type { SellEnquiry } from "./useSellEnquiry";
import { EnquiryInput } from "../../components/ui/EnquiryInput";
import { getConsentText } from "./sellForm";

type Props = Pick<SellEnquiry, "form" | "errors" | "update">;

export function CustomerFields({ form, errors, update }: Props) {
  const consentText = getConsentText();

  return (
    <div className={styles.sectionBlock}>
      <h2 className={styles.sectionHeading}>
        {"Contact Details"}
      </h2>

      <div className={styles.formGrid}>
        <EnquiryInput
          id="sell-customer-name"
          name="ownerName"
          autoComplete="name"
          label={"Customer Name *"}
          value={form.ownerName}
          onChange={update("ownerName")}
          placeholder={"Full name"}
          error={errors.ownerName}
          styles={styles}
        />

        <EnquiryInput
          id="sell-customer-phone"
          name="phone"
          autoComplete="tel"
          label={"Mobile Number *"}
          value={form.phone}
          onChange={update("phone")}
          placeholder={"10-digit mobile number"}
          type="tel"
          error={errors.phone}
          styles={styles}
        />

        <label htmlFor="sell-contact-method" className={styles.field}>
          <span className={styles.fieldLabel}>{"Preferred Contact Method (Recommended)"}</span>
          <select id="sell-contact-method" name="contactMethod" value={form.contactMethod} onChange={update("contactMethod")}>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Phone Call">{"Phone Call"}</option>
          </select>
        </label>

        <EnquiryInput
          id="sell-customer-city"
          name="city"
          label={"City / Location"}
          value={form.city}
          onChange={update("city")}
          placeholder={"e.g., Coimbatore, Erode"}
          styles={styles}
        />

        <label htmlFor="sell-customer-notes" className={`${styles.field} ${styles.fullWidth}`}>
          <span className={styles.fieldLabel}>{"Additional Message (Optional)"}</span>
          <textarea
            id="sell-customer-notes"
            name="notes"
            rows={3}
            placeholder={"Any service history, ownership details, or preferred inspection time..."}
            value={form.notes}
            onChange={update("notes")}
          />
        </label>

        <div className={`${styles.consentField} ${styles.fullWidth}`} data-invalid={Boolean(errors.consentAccepted) || undefined}>
          <label htmlFor="sell-consent" className={styles.consentLabel}>
            <input
              id="sell-consent"
              name="consentAccepted"
              type="checkbox"
              className={styles.consentCheckbox}
              checked={form.consentAccepted}
              onChange={update("consentAccepted")}
              aria-invalid={Boolean(errors.consentAccepted) || undefined}
            />
            <span>{consentText}</span>
          </label>
          {errors.consentAccepted && <span className={styles.errorText}>{errors.consentAccepted}</span>}
        </div>
      </div>
    </div>
  );
}
