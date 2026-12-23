import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import styles from "../../pages/FinancePage.module.css";
import { PRIMARY_PHONE_HREF } from "../../utils/contact";
import {
  BENEFITS,
  DOCUMENT_GUIDANCE,
  FAQS,
  PROCESS_STEPS,
  TAMIL_TERMS,
} from "./guideContent";

export function FinanceGuide({ onRequestAssistance }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>FINANCE &amp; EMI ASSISTANCE</span>
        <h1 className={styles.title}>Car loan &amp; EMI guidance for your next used car</h1>
        <p className={styles.subtitle}>
          Explore estimated monthly payments, understand key finance terms in English and Tamil,
          and request assistance from our Gandhipuram, Coimbatore showroom. Loan approval and
          interest rates depend on the finance provider.
        </p>
        <div className={styles.heroActions}>
          <Button type="button" variant="primary" onClick={onRequestAssistance}>
            Request Loan Assistance
          </Button>
          <Button href={PRIMARY_PHONE_HREF} variant="secondary">
            Call
          </Button>
        </div>
      </section>

      <section className={styles.sectionBlock} aria-label="Finance benefits">
        <h2 className={styles.blockTitle}>How VIP CARS helps</h2>
        <div className={styles.benefitsGrid}>
          {BENEFITS.map((benefit) => (
            <Card key={benefit.title} className={styles.infoCard}>
              <h3>{benefit.title}</h3>
              <p>{benefit.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className={styles.sectionBlock} aria-label="EMI and finance terminology">
        <h2 className={styles.blockTitle}>Understanding EMI &amp; key terms (English &amp; Tanglish)</h2>
        <div className={styles.termsGrid}>
          {TAMIL_TERMS.map((term) => (
            <div key={term.label} className={styles.termCard}>
              <strong className={styles.termTa}>{term.label}</strong>
              <p className={styles.termDesc}>{term.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.twoCol} aria-label="Documents and finance process">
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Documents you may need later</h2>
          <p className={styles.panelNote}>
            Requirements depend on the lender. You do not need to share or upload these documents
            for this initial enquiry:
          </p>
          <ul className={styles.docList}>
            {DOCUMENT_GUIDANCE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>Step-by-step finance process</h2>
          <div className={styles.processList}>
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className={styles.processRow}>
                <span className={styles.processNum}>{step.num}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionBlock} aria-label="Finance frequently asked questions">
        <h2 className={styles.blockTitle}>Frequently asked questions</h2>
        <div className={styles.faqList}>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            const panelId = `finance-faq-panel-${idx}`;
            return (
              <div key={item.q} className={styles.faqItem}>
                <button
                  type="button"
                  className={styles.faqTrigger}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <svg
                    className={styles.faqChevron}
                    data-open={isOpen || undefined}
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                {isOpen && (
                  <p id={panelId} className={styles.faqAnswer}>
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
