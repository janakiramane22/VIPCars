import { Button } from "../../components/ui/Button";
import styles from "../../pages/FinancePage.module.css";
import { formatInr, parseLakhInput } from "./financeHelpers";

export function FinanceReview({
  form,
  carLabel,
  emiBreakdown,
  reviewHeadingRef,
  onConfirm,
  onEdit,
}) {
  const notSpecified = "Not specified";
  const parsedPrice = parseLakhInput(form.vehiclePrice);
  const parsedDown = parseLakhInput(form.downPayment);

  return (
    <div className={styles.confirmCard}>
      <span className={styles.eyebrow}>REVIEW INFORMATION</span>
      <h3 ref={reviewHeadingRef} tabIndex={-1} className={styles.confirmTitle}>
        Review your finance enquiry
      </h3>

      <dl className={styles.reviewGrid}>
        <div className={styles.reviewItem}>
          <dt>Customer Name</dt>
          <dd>{form.customerName.trim()}</dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Mobile Number</dt>
          <dd>{form.phone.trim()}</dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Interested Vehicle</dt>
          <dd>{carLabel}</dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Vehicle Price</dt>
          <dd>
            {parsedPrice.provided && parsedPrice.valid
              ? `₹${parsedPrice.value.toFixed(2)} lakh`
              : notSpecified}
          </dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Down Payment</dt>
          <dd>
            {parsedDown.provided && parsedDown.valid
              ? `₹${parsedDown.value.toFixed(2)} lakh`
              : notSpecified}
          </dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Preferred Tenure</dt>
          <dd>{form.tenureMonths ? `${form.tenureMonths} months` : notSpecified}</dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Illustrative Interest Rate</dt>
          <dd>{form.interestRate ? `${form.interestRate}% p.a. (Illustrative)` : notSpecified}</dd>
        </div>
        {emiBreakdown?.status === "calculated" && (
          <div className={styles.reviewItem}>
            <dt>Estimated Monthly EMI (Illustrative)</dt>
            <dd>{formatInr(emiBreakdown.monthlyEmi)}/month (Estimate only)</dd>
          </div>
        )}
        {emiBreakdown?.status === "no-loan" && (
          <div className={styles.reviewItem}>
            <dt>Estimated Monthly EMI</dt>
            <dd>₹0/month (Down payment covers full price)</dd>
          </div>
        )}
        <div className={styles.reviewItem}>
          <dt>Employment Type (Local only)</dt>
          <dd>{form.employmentType || notSpecified}</dd>
        </div>
        <div className={styles.reviewItem}>
          <dt>Monthly Income Range (Local only)</dt>
          <dd>{form.incomeRange || notSpecified}</dd>
        </div>
        <div className={`${styles.reviewItem} ${styles.fullWidth}`}>
          <dt>Additional Message</dt>
          <dd>{form.message.trim() || notSpecified}</dd>
        </div>
      </dl>

      <div className={styles.noticePanel} role="status">
        Your prepared WhatsApp message will include your name, mobile number, vehicle preference,
        price, down payment, tenure, illustrative interest rate, illustrative EMI (if calculable),
        and additional message. Employment type and monthly income range are not included in the
        WhatsApp message.
      </div>

      <p className={styles.disclaimer}>
        Disclaimer: Loan application, interest rate, and approval are subject to the finance
        provider&apos;s eligibility checks. An estimate is not a loan approval.
      </p>

      <div className={styles.confirmActions}>
        <Button type="button" variant="primary" onClick={onConfirm}>
          Prepare WhatsApp / Call Enquiry
        </Button>
        <Button type="button" variant="secondary" onClick={onEdit}>
          Edit Details
        </Button>
      </div>
    </div>
  );
}
