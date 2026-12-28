import { motion, useReducedMotion } from "motion/react";
import { whatsappLink } from "../../utils/contact";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { scrollRevealProps } from "../../utils/motion";
import { Button } from "../ui/Button";
import styles from "./Finance.module.css";

type Props = {
  onOpenFinance?: () => void;
};

export function Finance({ onOpenFinance }: Props) {
  const { settings } = usePublicSettings();
  const prefersReduced = useReducedMotion();

  const items = [
    {
      key: "emi",
      title: "EMI & down payment estimate",
      text: "Discuss down payment, loan tenure, and monthly EMI options with our showroom team.",
    },
    {
      key: "docs",
      title: "Loan document checklist",
      text: "Know the ID, income, and bank papers needed before submitting a loan application.",
    },
    {
      key: "rc",
      title: "Insurance & RC support",
      text: "Assistance with motor insurance and registration transfer alongside your purchase.",
    },
  ];

  return (
    <section id="finance" className={styles.section} aria-label={"Finance assistance"}>
      <motion.div className={styles.inner} {...scrollRevealProps(prefersReduced)}>
        <div className={styles.card}>
          <div className={styles.copyCol}>
            <span className={styles.eyebrow}>{"FINANCE ASSISTANCE"}</span>
            <h2 className={styles.title}>{"Car loan & EMI guidance"}</h2>
            <p className={styles.description}>
              {"Get help with used-car loans, insurance renewal, and RC transfer at our Coimbatore showroom before you decide."}
            </p>

            <div className={styles.actions}>
              <Button variant="primary" onClick={onOpenFinance}>
                {"View Loan & EMI Guide"}
              </Button>
              <Button
                variant="secondary"
                href={whatsappLink("Hi VIP CARS, I would like to enquire about finance assistance.", settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {"WhatsApp Enquiry"}
              </Button>
            </div>

            <p className={styles.disclaimer}>
              {"Eligibility, interest rates, and terms depend on the finance provider. An estimate is not a loan approval."}
            </p>
          </div>

          <div className={styles.stepsCol}>
            {items.map((item) => (
              <div key={item.key} className={styles.step}>
                <h3 className={styles.stepTitle}>{item.title}</h3>
                <p className={styles.stepText}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
