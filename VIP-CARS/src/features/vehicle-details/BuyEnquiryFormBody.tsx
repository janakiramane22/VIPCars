import { useId, useState } from "react";
import { Button } from "../../components/ui/Button";
import type { CarListing } from "../../data/cars";
import styles from "./BuyEnquirySection.module.css";
import { isIndianMobile } from "../../utils/contact";
import {
  BUY_ENQUIRY_CONSENT_VERSION,
  getBuyEnquiryConsentText,
  submitBuyEnquiry,
  type BuyEnquiryPayload,
  type BuyEnquiryResponse,
} from "./buyEnquiryApi";

type Props = { car: CarListing; nameInputRef?: React.RefObject<HTMLInputElement | null> };
type FormErrors = { customerName?: string; mobileNumber?: string; consentAccepted?: string };

export function BuyEnquiryFormBody({ car, nameInputRef }: Props) {
  const nameInputId = useId();
  const mobileInputId = useId();
  const commentInputId = useId();
  const consentId = useId();

  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [customerComment, setCustomerComment] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<BuyEnquiryResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || car.status !== "Available") return;
    const next: FormErrors = {};
    if (customerName.trim().length < 2) next.customerName = "Please enter your full name.";
    if (!isIndianMobile(mobileNumber.trim())) next.mobileNumber = "Enter a valid 10-digit Indian mobile number.";
    if (!consentAccepted) next.consentAccepted = "Please confirm your consent so our team can contact you.";
    setErrors(next);
    setSubmitError(null);
    if (Object.keys(next).length > 0) return;

    const trimmedComment = customerComment.trim();
    const payload: BuyEnquiryPayload = {
      vehicleId: car.id,
      customerName: customerName.trim(),
      mobileNumber: mobileNumber.trim(),
      consentAccepted: true,
      consentVersion: BUY_ENQUIRY_CONSENT_VERSION,
      source: "WEBSITE",
      ...(trimmedComment ? { customerComment: trimmedComment } : {}),
    };

    setIsSubmitting(true);
    try {
      const response = await submitBuyEnquiry(payload);
      setCustomerComment("");
      setSubmittedRecord(response);
    } catch {
      setSubmitError("We couldn't submit your enquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div className={styles.successBox} role="status" aria-live="polite">
        <span className={styles.successBadge}>Enquiry Received</span>
        <h3 className={styles.successTitle}>Enquiry submitted successfully.</h3>
        <p className={styles.successText}>Thank you for your interest. Our team will contact you soon regarding this vehicle.</p>
        <div className={styles.successMeta}>Reference ID: <strong>{submittedRecord.id}</strong></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.form}>
      <div className={styles.field}>
        <label htmlFor={nameInputId} className={styles.fieldLabel}>Full Name *</label>
        <input
          ref={nameInputRef}
          id={nameInputId}
          required
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={customerName}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.customerName)}
          className={`${styles.fieldInput} ${errors.customerName ? styles.fieldInputError : ""}`}
          onChange={(e) => { setCustomerName(e.target.value); if (errors.customerName) setErrors((p) => ({ ...p, customerName: undefined })); }}
        />
        {errors.customerName && <span className={styles.errorText} role="alert">{errors.customerName}</span>}
      </div>
      <div className={styles.field}>
        <label htmlFor={mobileInputId} className={styles.fieldLabel}>Mobile Number *</label>
        <input
          id={mobileInputId}
          required
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="10-digit mobile number"
          value={mobileNumber}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.mobileNumber)}
          className={`${styles.fieldInput} ${errors.mobileNumber ? styles.fieldInputError : ""}`}
          onChange={(e) => { setMobileNumber(e.target.value); if (errors.mobileNumber) setErrors((p) => ({ ...p, mobileNumber: undefined })); }}
        />
        {errors.mobileNumber && <span className={styles.errorText} role="alert">{errors.mobileNumber}</span>}
      </div>
      <div className={styles.field}>
        <label htmlFor={commentInputId} className={styles.fieldLabel}>Customer Comment (optional)</label>
        <textarea
          id={commentInputId}
          name="customerComment"
          rows={3}
          placeholder="Enter any questions or additional information about this car."
          value={customerComment}
          disabled={isSubmitting}
          className={styles.fieldTextarea}
          onChange={(e) => setCustomerComment(e.target.value)}
        />
      </div>
      <div className={styles.consentWrap}>
        <label htmlFor={consentId} className={styles.consentLabel}>
          <input
            id={consentId}
            type="checkbox"
            className={styles.consentCheckbox}
            checked={consentAccepted}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.consentAccepted)}
            onChange={(e) => { setConsentAccepted(e.target.checked); if (errors.consentAccepted) setErrors((p) => ({ ...p, consentAccepted: undefined })); }}
          />
          <span>{getBuyEnquiryConsentText()}</span>
        </label>
        {errors.consentAccepted && <span className={styles.errorText} role="alert">{errors.consentAccepted}</span>}
      </div>
      {submitError && <div className={styles.errorBanner} role="alert">{submitError}</div>}
      <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
        {isSubmitting ? "Submitting Enquiry…" : "Submit Enquiry"}
      </Button>
    </form>
  );
}
