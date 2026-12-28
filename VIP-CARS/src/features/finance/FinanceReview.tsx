import { Button } from "../../components/ui/Button";
import styles from "../../pages/FinancePage.module.css";
import { FINANCE_CONSENT_VERSION, getFinanceConsentText } from "./financeApi";
import { resolveDisplayLabelForValue } from "../../services/publicFormOptionsApi";
import type { FinanceEnquiry } from "./useFinanceEnquiry";

type Props = Pick<
  FinanceEnquiry,
  "form" | "formOptions" | "carLabel" | "estimatedEmi" | "isSubmitting" | "submitError" | "handleConfirm" | "setStage"
>;

export function FinanceReview({
  form,
  formOptions,
  carLabel,
  estimatedEmi,
  isSubmitting,
  submitError,
  handleConfirm,
  setStage,
}: Props) {
  const notSpecified = "Not specified";

  return (
    <div className={styles.confirmCard}>
      <span className={styles.eyebrow}>{"REVIEW INFORMATION"}</span>
      <h3 className={styles.confirmTitle}>{"Confirm your finance enquiry"}</h3>
      <div className={styles.reviewGrid}>
        <div>
          <span>{"Customer Name"}</span>
          <strong>{form.customerName}</strong>
        </div>
        <div>
          <span>{"Mobile Number"}</span>
          <strong>{form.phone}</strong>
        </div>
        <div>
          <span>{"Interested Vehicle"}</span>
          <strong>{carLabel}</strong>
        </div>
        <div>
          <span>{"Vehicle Price"}</span>
          <strong>{form.vehiclePrice || notSpecified}</strong>
        </div>
        <div>
          <span>{"Down Payment Budget"}</span>
          <strong>{form.downPayment ? `₹${form.downPayment} ${"lakh"}` : notSpecified}</strong>
        </div>
        <div>
          <span>{"Preferred Tenure"}</span>
          <strong>{form.tenureMonths ? `${form.tenureMonths} ${"months"}` : "Flexible"}</strong>
        </div>
        {estimatedEmi && (
          <div>
            <span>{"Estimated Monthly EMI (Illustrative)"}</span>
            <strong>₹{estimatedEmi.toLocaleString("en-IN")}/{"mo (Estimate only)"}</strong>
          </div>
        )}
        <div>
          <span>{"Employment Type"}</span>
          <strong>
            {form.employmentType
              ? resolveDisplayLabelForValue(formOptions.employmentTypes, "employmentTypes", form.employmentType)
              : notSpecified}
          </strong>
        </div>
        <div>
          <span>{"Monthly Income Range"}</span>
          <strong>
            {form.incomeRange
              ? resolveDisplayLabelForValue(formOptions.incomeRanges, "incomeRanges", form.incomeRange)
              : notSpecified}
          </strong>
        </div>
        {form.message.trim() && (
          <div className={styles.fullSpan}>
            <span>{"Additional Message"}</span>
            <strong>{form.message.trim()}</strong>
          </div>
        )}
        <div className={styles.fullSpan}>
          <span>{`Customer Consent (v${FINANCE_CONSENT_VERSION})`}</span>
          <strong>{form.consentAccepted ? "Confirmed" : "Not confirmed"} — {getFinanceConsentText()}</strong>
        </div>
      </div>

      <p className={styles.disclaimer}>
        {"Disclaimer: Loan application, interest rate, and approval are subject to the finance provider's eligibility checks. An estimate is not a loan approval."}
      </p>

      {submitError && (
        <div className={styles.errorBox} role="alert">
          <strong>{"Submission could not be completed:"}</strong> {submitError}
        </div>
      )}

      <div className={styles.confirmActions}>
        <Button type="button" variant="primary" onClick={handleConfirm} disabled={isSubmitting}>
          {isSubmitting ? "Submitting…" : "Submit Enquiry"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setStage("edit")} disabled={isSubmitting}>
          {"Edit Details"}
        </Button>
      </div>
    </div>
  );
}
