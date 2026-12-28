import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { scrollToSectionId } from "../../utils/scroll";
import { Button } from "./Button";
import styles from "./FooterReveal.module.css";

type Props = {
  children: ReactNode;
};

export function FooterReveal({ children }: Props) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onReveal = () => {
      setOpen(true);
      requestAnimationFrame(() => {
        setTimeout(() => scrollToSectionId("contact"), prefersReduced ? 0 : 120);
      });
    };
    window.addEventListener("vip:reveal-footer", onReveal);
    return () => window.removeEventListener("vip:reveal-footer", onReveal);
  }, [prefersReduced]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          setTimeout(() => scrollToSectionId("contact"), prefersReduced ? 0 : 120);
        });
      } else {
        requestAnimationFrame(() => triggerRef.current?.querySelector("button")?.focus());
      }
      return next;
    });
  };

  return (
    <div className={styles.wrapper}>
      <div ref={triggerRef} className={styles.triggerBar}>
        <Button type="button" variant="secondary" onClick={handleToggle} aria-expanded={open} aria-controls={panelId}>
          {open ? "Hide Footer" : "Explore More"}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            className={styles.panel}
            initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: { duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0 } }
                : { height: 0, opacity: 0, transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] } }
            }
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
