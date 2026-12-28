import { Button } from "../../components/ui/Button";
import styles from "../../pages/SellCar.module.css";
import type { SellEnquiry } from "./useSellEnquiry";

type Props = Pick<SellEnquiry, "form" | "submissionResult" | "resetForm"> & {
  onBackHome: () => void;
};

export function SellConfirmation({ form, submissionResult, resetForm, onBackHome }: Props) {
  if (!submissionResult) return null;

  return (
    <section className={styles.confirmCard} aria-label={"Enquiry submitted"}>
      <span className={styles.confirmBadge}>
        {"STATUS:"} {submissionResult.status.toUpperCase()}
      </span>
      <h2 className={styles.confirmTitle}>
        {"Your enquiry has been submitted successfully. Our VIP CARS team will review your details and contact you."}
      </h2>
      <p className={styles.confirmText}>
        {"Reference ID:"} <strong>{submissionResult.enquiryId}</strong> ·{" "}
        {"Enquiry Type:"} <strong>{"Sell"}</strong> ·{" "}
        <strong>
          {form.year} {form.brand} {form.model} {form.variant}
        </strong>
      </p>

      {submissionResult.photoUploadStatus === "uploaded" && (
        <p className={styles.confirmText} role="status">
          {`Vehicle photographs uploaded (${submissionResult.uploadedPhotoCount ?? 0} file(s)).`}
        </p>
      )}

      {(submissionResult.photoUploadStatus === "failed" ||
        submissionResult.photoUploadStatus === "partial") && (
        <p className={styles.errorText} role="alert">
          {"Your Sell Request was saved, but photographs could not be uploaded. You can share photos with our team via WhatsApp or at the showroom."}
        </p>
      )}

      <div className={styles.confirmActions}>
        <Button type="button" variant="primary" onClick={resetForm}>
          {"Submit another enquiry"}
        </Button>
        <Button type="button" variant="secondary" onClick={onBackHome}>
          {"← Back to Home"}
        </Button>
      </div>
    </section>
  );
}
