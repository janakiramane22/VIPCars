import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { FooterContact } from "./FooterContact";
import { FooterLegalModal } from "./FooterLegalModal";
import { scrollToTop } from "../../utils/scroll";
import { FooterLinks } from "./FooterLinks";
import { formatOperatingHoursSummary, usePublicSettings } from "../../context/PublicSettingsContext";
import styles from "./Footer.module.css";

type Props = {
  onBackHome?: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onViewAllCars?: () => void;
  onOpenSellCar?: () => void;
  onOpenFinance?: () => void;
};

export function Footer({ onBackHome, onOpenSection, onViewAllCars, onOpenSellCar, onOpenFinance }: Props) {
  const { settings } = usePublicSettings();
  const [legalDoc, setLegalDoc] = useState<"privacy" | "terms" | null>(null);
  const hoursSummary = formatOperatingHoursSummary(settings.operatingHours.days);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const services = [
    "Pre-Owned Car Sales (Budget to Premium)",
    "In-House Mechanic Inspection & Written Report",
    "Document & History Verification",
    "Finance, Insurance & RC Assistance",
    "Direct Car Purchase",
  ];

  function openLegal(doc: "privacy" | "terms", trigger: HTMLButtonElement) {
    lastTriggerRef.current = trigger;
    setLegalDoc(doc);
  }

  const closeLegal = useCallback(() => {
    setLegalDoc(null);
  }, []);

  return (
    <footer id="contact" className={styles.footer} aria-label="VIP CARS footer">
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <a
              href="#/"
              onClick={(e) => {
                if (onBackHome) {
                  e.preventDefault();
                  onBackHome();
                } else {
                  scrollToTop(e);
                }
              }}
              className={styles.brand}
              aria-label="VIP CARS"
            >
              <img src="/vip-cars-logo-mark.png" alt="" className={styles.brandMarkImg} width={1024} height={457} />
              <img src="/vip-cars-wordmark.png" alt="VIP CARS" className={styles.brandWordmarkImg} width={1024} height={58} />
            </a>

            <p className={styles.aboutText}>
              {settings.businessDescription ||
                "VIP CARS is a pre-owned car dealership in Gandhipuram, Coimbatore, owning and selling its own inspected vehicles—backed by verified documents and clear guidance."}
            </p>
          </div>

          <FooterLinks
            onBackHome={onBackHome}
            onOpenSection={onOpenSection}
            onViewAllCars={onViewAllCars}
            onOpenSellCar={onOpenSellCar}
            onOpenFinance={onOpenFinance}
          />

          <div>
            <h3 className={styles.colTitle}>{"Services"}</h3>
            <ul className={styles.serviceList}>
              {services.map((service) => (
                <li key={service} className={styles.serviceItem}>
                  {service}
                </li>
              ))}
            </ul>
            <p className={styles.hours}>
              <strong>{"Opening Hours:"}</strong>
              <br />
              {hoursSummary || "Mon – Sat, 9:30 AM – 7:30 PM"}
            </p>
          </div>
          <FooterContact />
        </div>

        <div className={styles.bottomBar}>
          <span>
            {"Copyright © 2026 VIP CARS, Coimbatore. All Rights Reserved."}
          </span>
          <div className={styles.legalLinks}>
            <button type="button" onClick={(e) => openLegal("privacy", e.currentTarget)} className={styles.legalBtn}>
              {"Privacy Policy"}
            </button>
            <span>·</span>
            <button type="button" onClick={(e) => openLegal("terms", e.currentTarget)} className={styles.legalBtn}>
              {"Terms & Conditions"}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence onExitComplete={() => lastTriggerRef.current?.focus()}>
        {legalDoc && <FooterLegalModal key={legalDoc} legalDoc={legalDoc} onClose={closeLegal} />}
      </AnimatePresence>
    </footer>
  );
}
