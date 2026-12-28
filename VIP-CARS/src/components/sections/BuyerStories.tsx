import { motion, useReducedMotion } from "motion/react";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { scrollRevealProps } from "../../utils/motion";
import styles from "./BuyerStories.module.css";

export function BuyerStories() {
  const { settings } = usePublicSettings();
  const phone = settings.primaryPhone || "91506 14445";
  const prefersReduced = useReducedMotion();

  const steps = [
    {
      num: "01",
      title: "Browse available cars",
      desc: "Compare asking prices, kilometres, fuel, transmission, and vehicle details online.",
    },
    {
      num: "02",
      title: "Contact VIP CARS",
      desc: `Call or WhatsApp ${phone} to confirm availability and ask about inspection or history records.`,
    },
    {
      num: "03",
      title: "Visit showroom & test drive",
      desc: "Visit our Gandhipuram, Coimbatore showroom to inspect the vehicle in person and arrange a test drive.",
    },
    {
      num: "04",
      title: "Discuss documentation & purchase",
      desc: "Review verified documents, discuss finance options, and complete purchase formalities.",
    },
  ];

  return (
    <section id="buying-process" className={styles.section} aria-label={"Buying process"}>
      <motion.div className={styles.inner} {...scrollRevealProps(prefersReduced)}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>{"BUYING PROCESS"}</span>
          <h2 className={styles.title}>{"Four straightforward steps"}</h2>
        </div>

        <ol className={styles.grid}>
          {steps.map((step) => (
            <li key={step.num} className={styles.stepCard}>
              <div className={styles.stepNumRow}>
                <span className={styles.stepNum}>{step.num}</span>
                <span className={styles.stepConnector} aria-hidden="true" />
              </div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepDesc}>{step.desc}</p>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}
