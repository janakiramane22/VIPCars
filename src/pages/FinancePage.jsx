import { useCallback, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EMIEstimate } from "../features/finance/EMIEstimate";
import { FinanceFields } from "../features/finance/FinanceFields";
import { FinanceGuide } from "../features/finance/FinanceGuide";
import { FinanceNextSteps } from "../features/finance/FinanceNextSteps";
import { FinanceReview } from "../features/finance/FinanceReview";
import { useFinanceEnquiry } from "../features/finance/useFinanceEnquiry";
import { PRIMARY_PHONE_HREF } from "../utils/contact";
import styles from "./FinancePage.module.css";

export function FinancePage() {
  const location = useLocation();
  const initialCarId = typeof location.state?.carId === "string" ? location.state.carId : "";

  const formSectionRef = useRef(null);
  const reviewHeadingRef = useRef(null);
  const nextStepsHeadingRef = useRef(null);

  const onScrollToForm = useCallback(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    formSectionRef.current?.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const onFocusReview = useCallback(() => {
    requestAnimationFrame(() => reviewHeadingRef.current?.focus());
  }, []);

  const onFocusNextSteps = useCallback(() => {
    requestAnimationFrame(() => nextStepsHeadingRef.current?.focus());
  }, []);

  const enquiry = useFinanceEnquiry(initialCarId, {
    onScrollToForm,
    onFocusReview,
    onFocusNextSteps,
  });

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <ol className={styles.breadcrumbList}>
          <li>
            <Link to="/" className={styles.breadcrumbLink}>
              Home
            </Link>
          </li>
          <li aria-hidden="true" className={styles.breadcrumbSep}>
            /
          </li>
          <li aria-current="page" className={styles.breadcrumbCurrent}>
            Finance Assistance
          </li>
        </ol>
      </nav>

      <FinanceGuide onRequestAssistance={enquiry.scrollToFormSection} />

      <section
        id="finance-form"
        ref={formSectionRef}
        className={styles.sectionBlock}
        aria-label="Finance enquiry form"
      >
        <h2 className={styles.blockTitle}>Request finance assistance</h2>
        <p className={styles.formSub}>
          Short initial enquiry. No bank or ID documents are needed here.
        </p>

        {enquiry.stage === "edit" && (
          <form className={styles.formCard} onSubmit={enquiry.handleReview} noValidate>
            <FinanceFields
              form={enquiry.form}
              errors={enquiry.errors}
              updateField={enquiry.updateField}
              handleSelectCar={enquiry.handleSelectCar}
            />

            <EMIEstimate emiBreakdown={enquiry.emiBreakdown} />

            <div className={styles.confirmActions}>
              <Button type="submit" variant="primary">
                Review Information
              </Button>
              <Button href={PRIMARY_PHONE_HREF} variant="secondary">
                Call
              </Button>
            </div>
          </form>
        )}

        {enquiry.stage === "review" && (
          <FinanceReview
            form={enquiry.form}
            carLabel={enquiry.carLabel}
            emiBreakdown={enquiry.emiBreakdown}
            reviewHeadingRef={reviewHeadingRef}
            onConfirm={enquiry.handleProceedToNextSteps}
            onEdit={enquiry.handleEdit}
          />
        )}

        {enquiry.stage === "nextSteps" && (
          <FinanceNextSteps
            carLabel={enquiry.carLabel}
            whatsappUrl={enquiry.whatsappUrl}
            nextStepsHeadingRef={nextStepsHeadingRef}
            onEdit={enquiry.handleEdit}
            onReset={enquiry.resetForm}
          />
        )}
      </section>
    </div>
  );
}
