import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useFinanceEnquiry } from "../features/finance/useFinanceEnquiry";
import { FinanceGuide } from "../features/finance/FinanceGuide";
import { FinanceReview } from "../features/finance/FinanceReview";
import { FinanceConfirmation } from "../features/finance/FinanceConfirmation";
import { FinanceFields } from "../features/finance/FinanceFields";
import { Nav } from "../components/layout/Nav";
import { Footer } from "../components/layout/Footer";
import { Button } from "../components/ui/Button";
import { FooterReveal } from "../components/ui/FooterReveal";
import { usePublicSettings } from "../context/PublicSettingsContext";
import { telHref } from "../utils/contact";
import { revealProps } from "../utils/motion";
import type { CarListing } from "../data/cars";
import styles from "./FinancePage.module.css";

type Props = {
  initialCar?: CarListing | null;
  onBackHome: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onViewAllCars: () => void;
  onOpenSellCar?: () => void;
};

export function FinancePage({ initialCar, onBackHome, onOpenSection, onViewAllCars, onOpenSellCar }: Props) {
  const { settings } = usePublicSettings();
  const prefersReduced = useReducedMotion();
  const enquiry = useFinanceEnquiry(initialCar);
  const { stage, handleReview, emiBreakdown, form } = enquiry;

  return (
    <div className={styles.page}>
      <Nav theme="light" activeRoute="finance" onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={onViewAllCars} onOpenSellCar={onOpenSellCar} />
      <main className={styles.main}>
        <nav className={styles.breadcrumb} aria-label={"Breadcrumb"}>
          <ol className={styles.breadcrumbList}>
            <li>
              <button type="button" className={styles.breadcrumbLink} onClick={onBackHome}>
                {"Home"}
              </button>
            </li>
            <li aria-hidden="true" className={styles.breadcrumbSep}>/</li>
            <li aria-current="page" className={styles.breadcrumbCurrent}>
              {"Finance Assistance"}
            </li>
          </ol>
        </nav>
        <FinanceGuide />
        <section id="finance-form" className={styles.sectionBlock} aria-label={"Finance enquiry form"}>
          <h2 className={styles.blockTitle}>{"Request finance assistance"}</h2>
          <p className={styles.formSub}>
            {"Short initial enquiry. No bank or ID documents are needed here."}
          </p>

          <AnimatePresence mode="wait" initial={false}>
            {stage === "confirmed" && <motion.div key="confirmed" {...revealProps(prefersReduced, 8)}><FinanceConfirmation {...enquiry} onBackHome={onBackHome} /></motion.div>}
            {stage === "review" && <motion.div key="review" {...revealProps(prefersReduced, 8)}><FinanceReview {...enquiry} /></motion.div>}
            {stage === "edit" && (
              <motion.form key="edit" className={styles.formCard} onSubmit={handleReview} noValidate {...revealProps(prefersReduced, 8)}>
                <FinanceFields {...enquiry} />
                {emiBreakdown && (
                  <motion.div key={`${emiBreakdown.monthlyEmi}-${emiBreakdown.loanAmount}`} className={styles.emiEstimateBox} role="status" aria-live="polite" initial={prefersReduced ? false : { opacity: 0.85 }} animate={{ opacity: 1 }} transition={{ duration: prefersReduced ? 0 : 0.18 }}>
                    <div>
                      <span className={styles.emiLabel}>{"Estimated Monthly EMI (Illustrative)"}</span>
                      <strong className={styles.emiFigure}>₹{emiBreakdown.monthlyEmi.toLocaleString("en-IN")}/month</strong>
                    </div>
                    <p className={styles.emiAssumptions}>
                      {"Loan Amount:"} <strong>₹{emiBreakdown.loanAmount.toLocaleString("en-IN")}</strong> · {"Total Payable:"} <strong>₹{emiBreakdown.totalPayable.toLocaleString("en-IN")}</strong> ({emiBreakdown.interestRate}% p.a. over {form.tenureMonths} months). {"Estimate only—processing fees, insurance, and RC charges are separate. Not a loan approval."}
                    </p>
                  </motion.div>
                )}

                <div className={styles.confirmActions}>
                  <Button type="submit" variant="primary">{"Review Information"}</Button>
                  <Button href={telHref(settings.primaryPhone)} variant="secondary">{"Call"}</Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </section>
      </main>
      <FooterReveal>
        <Footer onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={onViewAllCars} onOpenSellCar={onOpenSellCar} />
      </FooterReveal>
    </div>
  );
}
