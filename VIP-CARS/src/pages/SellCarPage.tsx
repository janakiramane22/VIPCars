import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useSellEnquiry } from "../features/sell/useSellEnquiry";
import { SellIntro } from "../features/sell/SellIntro";
import { SellConfirmation } from "../features/sell/SellConfirmation";
import { SellReviewModal } from "../features/sell/SellReviewModal";
import { VehicleFields } from "../features/sell/VehicleFields";
import { PhotoUpload } from "../features/sell/PhotoUpload";
import { CustomerFields } from "../features/sell/CustomerFields";
import { Nav } from "../components/layout/Nav";
import { Footer } from "../components/layout/Footer";
import { Button } from "../components/ui/Button";
import { FooterReveal } from "../components/ui/FooterReveal";
import { revealProps } from "../utils/motion";
import styles from "./SellCar.module.css";

type Props = {
  onBackHome: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onViewAllCars: () => void;
  onOpenFinance?: () => void;
};

export function SellCar({ onBackHome, onOpenSection, onViewAllCars, onOpenFinance }: Props) {
  const prefersReduced = useReducedMotion();
  const reviewRowRef = useRef<HTMLDivElement>(null);
  const enquiry = useSellEnquiry();
  const { stage, isIneligibleCategory, handleReview } = enquiry;

  return (
    <div className={styles.page}>
      <Nav theme="light" activeRoute="sell-car" onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={onViewAllCars} onOpenFinance={onOpenFinance} />
      <main className={styles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <button type="button" onClick={onBackHome}>{"Home"}</button>
          <span aria-hidden="true">/</span>
          <span className={styles.crumbCurrent} aria-current="page">
            {"Sell My Car"}
          </span>
        </nav>

        <SellIntro />
        <AnimatePresence mode="wait" initial={false}>
          {stage === "confirmed" && <motion.div key="confirmed" {...revealProps(prefersReduced, 8)}><SellConfirmation {...enquiry} onBackHome={onBackHome} /></motion.div>}
          {stage === "edit" && (
            <motion.form key="edit" className={styles.formCard} onSubmit={handleReview} noValidate {...revealProps(prefersReduced, 8)}>
              <div className={styles.sectionBlock}>
                <VehicleFields {...enquiry} />
                <PhotoUpload {...enquiry} />
              </div>
              <CustomerFields {...enquiry} />
              <p className={styles.ruleNote}>
                {"Submission does not guarantee purchase or an offer. Our team reviews every enquiry and may require a physical inspection."}
              </p>

              <div ref={reviewRowRef} className={styles.submitRow}>
                <Button type="submit" variant="primary" disabled={isIneligibleCategory}>{"Review Details"}</Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
        <AnimatePresence onExitComplete={() => reviewRowRef.current?.querySelector("button")?.focus()}>
          {enquiry.reviewOpen && <SellReviewModal {...enquiry} />}
        </AnimatePresence>
      </main>
      <FooterReveal>
        <Footer onBackHome={onBackHome} onOpenSection={onOpenSection} onViewAllCars={onViewAllCars} onOpenFinance={onOpenFinance} />
      </FooterReveal>
    </div>
  );
}
