import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { telHref } from "../../utils/contact";
import { scrollToSection } from "../../utils/scroll";
import { BENEFITS, FAQS, FINANCE_TERMS, PROCESS_STEPS } from "./guideContent";
import styles from "../../pages/FinancePage.module.css";

export function FinanceGuide() {
  const { settings } = usePublicSettings();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>{"FINANCE & EMI ASSISTANCE"}</span>
        <h1 className={styles.title}>{"Car loan & EMI guidance for your next used car"}</h1>
        <p className={styles.subtitle}>
          {"Explore estimated monthly payments, understand key finance terms, and request assistance from our Coimbatore team. Loan approval and interest rates depend on the finance provider."}
        </p>
        <div className={styles.heroActions}>
          <Button href="#finance-form" variant="primary" onClick={scrollToSection("finance-form")}>
            {"Request Loan Assistance"}
          </Button>
          <Button href={telHref(settings.primaryPhone)} variant="secondary">Call</Button>
        </div>
      </section>

      <section className={styles.sectionBlock} aria-label={"Finance benefits"}>
        <h2 className={styles.blockTitle}>{"How VIP CARS helps"}</h2>
        <div className={styles.benefitsGrid}>
          {BENEFITS.map((b) => (
            <div key={b.title} className={styles.infoCard}>
              <h3>{b.title}</h3>
              <p>{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.sectionBlock} aria-label={"EMI and finance terminology"}>
        <h2 className={styles.blockTitle}>Understanding EMI &amp; key terms</h2>
        <div className={styles.termsGrid}>
          {FINANCE_TERMS.map((term) => (
            <div key={term.label} className={styles.termCard}>
              <strong className={styles.termTa}>{term.label}</strong>
              <p className={styles.termDesc}>{term.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.twoCol} aria-label={"Documents and process"}>
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>{"Documents you may need later"}</h2>
          <p className={styles.panelNote}>{"You do not need to upload these now. Our staff will guide you only when applying with a lender:"}</p>
          <ul className={styles.docList}>
            <li>{"Identity & address proof (e.g., Aadhaar / Passport / Voter ID)"}</li>
            <li>{"PAN card & passport-size photographs"}</li>
            <li>{"Income proof or recent bank statements (salaried or self-employed)"}</li>
            <li>{"Existing vehicle RC & insurance copy (handled with our team)"}</li>
          </ul>
        </div>
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}>{"Step-by-step finance process"}</h2>
          <div className={styles.processList}>
            {PROCESS_STEPS.map((s) => (
              <div key={s.num} className={styles.processRow}>
                <span className={styles.processNum}>{s.num}</span>
                <div>
                  <strong>{s.title}</strong>
                  <p>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.sectionBlock} aria-label={"Finance frequently asked questions"}>
        <h2 className={styles.blockTitle}>{"Frequently asked questions"}</h2>
        <div className={styles.faqList}>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className={styles.faqItem}>
                <button type="button" className={styles.faqTrigger} aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? null : idx)}>
                  <span>{item.q}</span>
                  <svg className={styles.faqChevron} data-open={isOpen || undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
