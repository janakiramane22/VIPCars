import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { CALL_BUTTON_LABEL, telHref } from "../../utils/contact";
import { revealProps } from "../../utils/motion";
import { Button } from "../../components/ui/Button";
import type { CarListing } from "../../data/cars";
import type { useTestDrive } from "./useTestDrive";
import styles from "../../pages/CarDetails.module.css";

type Props = { car: CarListing; onBackAllCars: () => void; enquiry: ReturnType<typeof useTestDrive> };

export function TestDriveOptions({ car, onBackAllCars, enquiry }: Props) {
  const { settings } = usePublicSettings();
  const prefersReduced = useReducedMotion();
  const { testDriveOpen, setTestDriveOpen, preferredTime, setPreferredTime, extraNote, setExtraNote, whatsappUrl } =
    enquiry;

  if (car.status !== "Available") {
    return (
      <div className={styles.ctaStack}>
        <Button variant="primary" fullWidth onClick={onBackAllCars}>
          {"View Available Cars"}
        </Button>
        <Button variant="secondary" fullWidth href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          {car.status === "Reserved"
            ? "Ask Status on WhatsApp"
            : "Ask for Similar Cars on WhatsApp"}
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.ctaStack}>
      <Button
        variant="primary"
        fullWidth
        onClick={() => setTestDriveOpen((prev) => !prev)}
        aria-expanded={testDriveOpen}
      >
        {testDriveOpen ? "Hide Test Drive Options" : "Request Test Drive"}
        <svg className={styles.tdChevron} data-open={testDriveOpen || undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Button>

      <AnimatePresence initial={false}>
        {testDriveOpen && (
          <motion.div key="td-panel" className={styles.testDrivePanel} aria-label={"Test drive contact options"} {...revealProps(prefersReduced, -6)}>
            <input id="test-drive-preferred-time" name="preferredTime" type="text" className={styles.tdInput} placeholder={"Preferred visit day/time (optional, e.g. Sat 11 AM)"} value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} aria-label={"Preferred visit day or time"} />
            <input id="test-drive-extra-note" name="extraNote" type="text" className={styles.tdInput} placeholder={"Additional question (optional)"} value={extraNote} onChange={(e) => setExtraNote(e.target.value)} aria-label={"Additional question"} />

            <p className={styles.tdNotice}>
              {"This opens WhatsApp with your car details prefilled. Tap Send, and our team will confirm availability and visit timing."}
            </p>

            <div className={styles.tdActions}>
              <Button variant="whatsapp" fullWidth href={whatsappUrl} target="_blank" rel="noopener noreferrer">{"Open WhatsApp"}</Button>
              <Button variant="secondary" fullWidth href={telHref(settings.primaryPhone)}>{CALL_BUTTON_LABEL}</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!testDriveOpen && (
        <Button variant="secondary" fullWidth href={telHref(settings.primaryPhone)}>
          {CALL_BUTTON_LABEL}
        </Button>
      )}

      <Button variant="ghost" fullWidth onClick={onBackAllCars}>
        {"← Back to All Cars"}
      </Button>
    </div>
  );
}
