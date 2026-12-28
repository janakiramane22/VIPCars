import { Button } from "../../components/ui/Button";
import styles from "./SellReviewModal.module.css";

type Props = {
  isSubmitting: boolean;
  hasPendingPhotoRetry: boolean;
  onFinishWithoutPhotos: () => void;
  onConfirmSubmit: () => void;
  onCloseReview: () => void;
};

export function SellReviewFooter({
  isSubmitting,
  hasPendingPhotoRetry,
  onFinishWithoutPhotos,
  onConfirmSubmit,
  onCloseReview,
}: Props) {

  return (
    <div className={styles.footer}>
      {hasPendingPhotoRetry ? (
        <>
          <Button type="button" variant="secondary" onClick={onFinishWithoutPhotos} disabled={isSubmitting}>
            {"Finish Without Photos"}
          </Button>
          <Button type="button" variant="primary" onClick={onConfirmSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Retrying Upload…" : "Retry Photo Upload"}
          </Button>
        </>
      ) : (
        <>
          <Button type="button" variant="secondary" onClick={onCloseReview} disabled={isSubmitting}>
            {"Edit Details"}
          </Button>
          <Button type="button" variant="primary" onClick={onConfirmSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Submitting…" : "Confirm & Submit"}
          </Button>
        </>
      )}
    </div>
  );
}
