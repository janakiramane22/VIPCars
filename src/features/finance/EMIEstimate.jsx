import styles from "../../pages/FinancePage.module.css";
import { formatInr } from "./financeHelpers";

export function EMIEstimate({ emiBreakdown }) {
  if (!emiBreakdown || (emiBreakdown.status !== "calculated" && emiBreakdown.status !== "no-loan")) {
    return null;
  }

  if (emiBreakdown.status === "no-loan") {
    return (
      <div className={styles.emiEstimateBox} role="status" aria-live="polite">
        <span className={styles.emiLabel}>Illustrative EMI Estimate</span>
        <strong className={styles.emiFigure}>No loan amount required (₹0/month)</strong>
        <p className={styles.emiAssumptions}>
          Your entered down payment covers the full vehicle price ({formatInr(emiBreakdown.totalCostWithDownPayment)}).
          Estimate only — processing fees, insurance and RC charges are separate. Not a loan approval.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.emiEstimateBox} role="status" aria-live="polite">
      <span className={styles.emiLabel}>Estimated Monthly EMI (Illustrative)</span>
      <strong className={styles.emiFigure}>{formatInr(emiBreakdown.monthlyEmi)}/month</strong>

      <div className={styles.emiMetricsGrid}>
        <div className={styles.emiMetricItem}>
          <span className={styles.emiMetricLabel}>Loan Amount</span>
          <span className={styles.emiMetricValue}>{formatInr(emiBreakdown.loanAmount)}</span>
        </div>
        <div className={styles.emiMetricItem}>
          <span className={styles.emiMetricLabel}>Total Interest</span>
          <span className={styles.emiMetricValue}>{formatInr(emiBreakdown.totalInterest)}</span>
        </div>
        <div className={styles.emiMetricItem}>
          <span className={styles.emiMetricLabel}>Total Loan Repayment</span>
          <span className={styles.emiMetricValue}>{formatInr(emiBreakdown.totalPayable)}</span>
        </div>
        <div className={styles.emiMetricItem}>
          <span className={styles.emiMetricLabel}>Total Cost (incl. Down Payment)</span>
          <span className={styles.emiMetricValue}>
            {formatInr(emiBreakdown.totalCostWithDownPayment)}
          </span>
        </div>
      </div>

      <p className={styles.emiAssumptions}>
        Based on illustrative {emiBreakdown.interestRate}% p.a. over {emiBreakdown.tenureMonths}{" "}
        months. Estimate only — processing fees, insurance and RC charges are separate. Not a loan
        approval.
      </p>
    </div>
  );
}
