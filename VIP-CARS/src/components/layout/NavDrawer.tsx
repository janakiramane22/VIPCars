import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { ActiveRoute } from "./Nav";
import styles from "./Nav.module.css";

type Props = {
  activeRoute?: ActiveRoute;
  adminUrl?: string | null;
  callHref: string;
  whatsappHref: string;
  onClose: (restoreFocus?: boolean) => void;
  onAction: (fn?: () => void, sectionId?: string) => (e: React.MouseEvent) => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onViewAllCars?: () => void;
  onOpenSellCar?: () => void;
  onOpenFinance?: () => void;
};

export function NavDrawer({
  activeRoute,
  adminUrl,
  callHref,
  whatsappHref,
  onClose,
  onAction,
  onOpenSection,
  onViewAllCars,
  onOpenSellCar,
  onOpenFinance,
}: Props) {
  const prefersReduced = useReducedMotion();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isCarsActive = activeRoute === "all-cars" || activeRoute === "car-detail";

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(true);
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const focusables = Array.from(drawerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <>
      <motion.div
        className={styles.drawerBackdrop}
        onClick={() => onClose(true)}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
        exit={{ opacity: 0, pointerEvents: "none", transition: { duration: prefersReduced ? 0 : 0.2, ease: [0.4, 0, 0.2, 1] } }}
      />
      <motion.div
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label={"Mobile navigation"}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0, transition: { duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] } }}
        exit={
          prefersReduced
            ? { opacity: 0, pointerEvents: "none", transition: { duration: 0 } }
            : { opacity: 0, y: -14, pointerEvents: "none", transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } }
        }
      >
        <div className={styles.drawerTop}>
          <span className={styles.drawerTitle}>{"Menu"}</span>
          <button ref={closeBtnRef} type="button" className={styles.drawerCloseBtn} onClick={() => onClose(true)} aria-label={"Close navigation menu"}>
            ×
          </button>
        </div>
        <nav className={styles.drawerLinks} aria-label={"Mobile navigation links"}>
          <button type="button" className={styles.drawerLink} aria-current={isCarsActive ? "page" : undefined} onClick={onAction(onViewAllCars)}>
            {"Buy"}
          </button>
          <button type="button" className={styles.drawerLink} aria-current={activeRoute === "sell-car" ? "page" : undefined} onClick={onAction(onOpenSellCar)}>
            {"Sell"}
          </button>
          <button type="button" className={styles.drawerLink} aria-current={activeRoute === "finance" ? "page" : undefined} onClick={onAction(onOpenFinance)}>
            {"Finance"}
          </button>
          <a className={styles.drawerLink} href="#about" onClick={onAction(onOpenSection ? () => onOpenSection("about") : undefined, "about")}>
            {"About Us"}
          </a>
          <a
            className={styles.drawerLink}
            href="#contact"
            onClick={(e) => {
              onClose(false);
              if (!document.getElementById("contact")) {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent("vip:reveal-footer"));
                return;
              }
              onAction(undefined, "contact")(e);
            }}
          >
            {"Contact Us"}
          </a>
          {adminUrl && (
            <a className={styles.drawerLink} href={adminUrl} target="_blank" rel="noopener noreferrer" onClick={() => onClose(false)} aria-label={"Open Admin Portal"}>
              Admin
            </a>
          )}
        </nav>
        <div className={styles.drawerActions}>
          <a className={styles.drawerCall} href={callHref}>
            {"Call"}
          </a>
          <a className={styles.drawerWhatsapp} href={whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
      </motion.div>
    </>
  );
}
