import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useScrollLock } from "../../hooks/useScrollLock";
import { CONSENT_VERSION, getConsentText } from "./sellForm";
import { resolveDisplayLabelForValue } from "../../services/publicFormOptionsApi";
import { SellReviewFooter } from "./SellReviewFooter";
import { SellReviewPhotoGrid } from "./SellReviewPhotoGrid";
import type { SellEnquiry } from "./useSellEnquiry";
import styles from "./SellReviewModal.module.css";

type Props = Pick<
  SellEnquiry,
  | "form"
  | "photos"
  | "formOptions"
  | "isSubmitting"
  | "submitError"
  | "hasPendingPhotoRetry"
  | "handleConfirmSubmit"
  | "finishWithoutPhotos"
  | "closeReview"
>;

export function SellReviewModal({
  form,
  photos,
  formOptions,
  isSubmitting,
  submitError,
  hasPendingPhotoRetry,
  handleConfirmSubmit,
  finishWithoutPhotos,
  closeReview,
}: Props) {
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const notSpecified = "Not specified";
  const consentText = getConsentText();
  useScrollLock(true);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        e.preventDefault();
        closeReview();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeReview, isSubmitting]);

  return (
    <motion.div
      className={styles.backdrop}
      onClick={() => !isSubmitting && closeReview()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, pointerEvents: "none", transition: { duration: prefersReduced ? 0 : 0.18, ease: [0.4, 0, 0.2, 1] } }}
    >
      <motion.div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sell-review-title"
        onClick={(e) => e.stopPropagation()}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
        exit={prefersReduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.18, ease: [0.4, 0, 0.2, 1] } }}
      >
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>{"REVIEW ENQUIRY"}</span>
            <h2 id="sell-review-title" className={styles.title}>
              {"Confirm Sell Details"}
            </h2>
          </div>
          <button ref={closeBtnRef} type="button" className={styles.closeBtn} onClick={closeReview} disabled={isSubmitting} aria-label={"Close review modal"}>
            ×
          </button>
        </div>

        <div className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>{"Customer Information"}</h3>
            <dl className={styles.grid}>
              <div><dt>{"Name"}</dt><dd>{form.ownerName}</dd></div>
              <div><dt>{"Contact Number"}</dt><dd>{form.phone} ({form.contactMethod})</dd></div>
              <div><dt>{"City"}</dt><dd>{form.city || notSpecified}</dd></div>
              {form.notes && <div className={styles.fullSpan}><dt>{"Additional Information"}</dt><dd>{form.notes}</dd></div>}
              <div className={styles.fullSpan}>
                <dt>{`Customer Consent (v${CONSENT_VERSION})`}</dt>
                <dd>{form.consentAccepted ? "Confirmed" : "Not confirmed"} — {consentText}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>{"Vehicle Information"}</h3>
            <dl className={styles.grid}>
              <div><dt>{"Enquiry Type"}</dt><dd>{"Sell"}</dd></div>
              <div><dt>{"Vehicle"}</dt><dd>{form.year} {form.brand} {form.model} {form.variant}</dd></div>
              <div><dt>{"Kilometres"}</dt><dd>{Number(form.km).toLocaleString("en-IN")} km</dd></div>
              <div><dt>{"Fuel / Transmission"}</dt><dd>{form.fuel ? resolveDisplayLabelForValue(formOptions.fuelTypes, "fuelTypes", form.fuel) : notSpecified} · {form.transmission ? resolveDisplayLabelForValue(formOptions.transmissions, "transmissions", form.transmission) : notSpecified}</dd></div>
              <div><dt>{"Condition"}</dt><dd>{resolveDisplayLabelForValue(formOptions.vehicleConditions, "vehicleConditions", form.condition)}</dd></div>
              <div><dt>{"Expected Value"}</dt><dd>{form.expectedPrice ? `₹${form.expectedPrice}` : notSpecified}</dd></div>
              <div><dt>{"Photos Selected"}</dt><dd>{`${photos.length} photo(s)`}</dd></div>
              <SellReviewPhotoGrid photos={photos} />
              <div className={styles.fullSpan}><dt>{"Condition Disclosure"}</dt><dd>{form.conditionDisclosure.trim() || notSpecified}</dd></div>
            </dl>
          </section>

          {submitError && (
            <div className={styles.errorBox} role="alert">
              <strong>{"Submission could not be completed:"}</strong> {submitError}
            </div>
          )}
        </div>

        <SellReviewFooter
          isSubmitting={isSubmitting}
          hasPendingPhotoRetry={hasPendingPhotoRetry}
          onFinishWithoutPhotos={finishWithoutPhotos}
          onConfirmSubmit={handleConfirmSubmit}
          onCloseReview={closeReview}
        />
      </motion.div>
    </motion.div>
  );
}
