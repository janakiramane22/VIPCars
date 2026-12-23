import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import styles from "../../pages/FinancePage.module.css";
import { PRIMARY_PHONE_HREF } from "../../utils/contact";

export function FinanceNextSteps({
  carLabel,
  whatsappUrl,
  nextStepsHeadingRef,
  onEdit,
  onReset,
}) {
  const navigate = useNavigate();

  return (
    <div className={styles.confirmCard}>
      <span className={styles.confirmBadge}>FINANCE NEXT STEPS</span>
      <h3 ref={nextStepsHeadingRef} tabIndex={-1} className={styles.confirmTitle}>
        Your finance enquiry is ready.
      </h3>
      <p className={styles.confirmText}>
        Your details are prepared locally in your browser. No server submission has occurred.
        Open WhatsApp and press Send to share your enquiry for <strong>{carLabel}</strong>, or call
        our Coimbatore showroom directly.
      </p>

      <div className={styles.noticePanel} role="status">
        Opening WhatsApp does not confirm that your enquiry has been sent or received. Loan
        approval and final interest rates depend on the finance provider.
      </div>

      <div className={styles.confirmActions}>
        <Button href={whatsappUrl} target="_blank" rel="noopener noreferrer" variant="whatsapp">
          Open WhatsApp &amp; Press Send
        </Button>
        <Button href={PRIMARY_PHONE_HREF} variant="secondary">
          Call Showroom
        </Button>
        <Button type="button" variant="secondary" onClick={onEdit}>
          Edit Details
        </Button>
        <Button type="button" variant="ghost" onClick={onReset}>
          New Finance Enquiry
        </Button>
        <Button type="button" variant="ghost" onClick={() => navigate("/cars")}>
          Browse Available Cars
        </Button>
        <Button type="button" variant="ghost" onClick={() => navigate("/")}>
          Back to Home
        </Button>
      </div>
    </div>
  );
}
