import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useScrollLock } from "../../hooks/useScrollLock";
import styles from "./Footer.module.css";

type Props = {
  legalDoc: "privacy" | "terms";
  onClose: () => void;
};

export function FooterLegalModal({ legalDoc, onClose }: Props) {
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useScrollLock(true);

  useEffect(() => {
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <motion.div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, pointerEvents: "none", transition: { duration: prefersReduced ? 0 : 0.2, ease: [0.4, 0, 0.2, 1] } }}
    >
      <motion.div
        ref={dialogRef}
        className={styles.modalCard}
        onClick={(e) => e.stopPropagation()}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
        exit={prefersReduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96, transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } }}
      >
        <div className={styles.modalTop}>
          <h3 id="legal-modal-title">
            {legalDoc === "privacy" ? "Privacy Policy" : "Terms & Conditions"}
          </h3>
          <button ref={closeBtnRef} type="button" onClick={onClose} aria-label={"Close"}>
            ×
          </button>
        </div>
        <p className={styles.modalBody}>
          {legalDoc === "privacy"
            ? "VIP CARS collects contact and vehicle enquiry details solely to respond to buying, selling, test-drive, and finance assistance requests. We do not sell customer data to third-party marketplaces."
            : "All vehicle availability, pricing, and finance estimates are subject to in-person verification at the VIP CARS Coimbatore showroom. Written inspection reports and applicable sale terms are shared prior to purchase."}
        </p>
      </motion.div>
    </motion.div>
  );
}
