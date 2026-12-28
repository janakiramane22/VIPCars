import { Button } from "../../components/ui/Button";
import styles from "../../pages/FinancePage.module.css";
import type { FinanceEnquiry } from "./useFinanceEnquiry";

type Props = Pick<FinanceEnquiry, "form" | "carLabel" | "submissionResult" | "resetForm"> & {
  onBackHome: () => void;
};

export function FinanceConfirmation({ form, carLabel, submissionResult, resetForm, onBackHome }: Props) {
  if (!submissionResult) return null;

  return (
    <div className={styles.confirmCard}>
      <span className={styles.confirmBadge}>
        {"STATUS:"} {submissionResult.status.toUpperCase()}
      </span>
      <h3 className={styles.confirmTitle}>
        {`Your finance enquiry has been submitted, ${form.customerName}!`}
      </h3>
      <p className={styles.confirmText}>
        {"Our VIP CARS team will review your finance enquiry for "}
        <strong>{carLabel}</strong>.{" "}
        {"We may contact you by phone or WhatsApp regarding next steps."}
      </p>
      <p className={styles.confirmMeta}>
        {"Reference ID:"} <strong>{submissionResult.enquiryId}</strong>
      </p>
      <div className={styles.confirmActions}>
        <Button type="button" variant="primary" onClick={onBackHome}>
          {"← Back to Home"}
        </Button>
        <Button type="button" variant="secondary" onClick={resetForm}>
          {"New finance enquiry"}
        </Button>
      </div>
    </div>
  );
}
