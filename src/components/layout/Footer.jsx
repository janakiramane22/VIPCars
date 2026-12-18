import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  INSTAGRAM_URL,
  SHOWROOM_MAP_URL,
  SHOWROOM_PHONES,
  YOUTUBE_URL,
  whatsappLink,
} from "../../utils/contact";
import { InstagramIcon, PhoneIcon, YouTubeIcon } from "./NavIcons";
import styles from "./Footer.module.css";

const SERVICES = [
  "Pre-Owned Car Sales (Budget to Premium)",
  "In-House Mechanic Inspection & Written Report",
  "Document & History Verification",
  "Finance, Insurance & RC Assistance",
  "Direct Car Purchase & Exchange",
];

const LEGAL_COPY = {
  privacy: {
    title: "Privacy Policy",
    body: "VIP CARS collects contact and vehicle enquiry details solely to respond to buying, selling, exchange, test-drive, and finance assistance requests. We do not sell customer data to third-party marketplaces.",
  },
  terms: {
    title: "Terms & Conditions",
    body: "All vehicle availability, pricing, and finance estimates are subject to in-person verification at the VIP CARS Coimbatore showroom. Written inspection reports and applicable sale terms are shared prior to purchase.",
  },
};

export function Footer() {
  const [legalDoc, setLegalDoc] = useState(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const closeLegal = useCallback(() => {
    setLegalDoc(null);
    requestAnimationFrame(() => lastTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!legalDoc) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLegal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [legalDoc, closeLegal]);

  function handleSectionClick(event, sectionId) {
    event.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: sectionId } });
    }
  }

  return (
    <footer id="contact" className={styles.footer} aria-label="VIP CARS footer">
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link to="/" className={styles.brand} aria-label="VIP CARS">
              <img
                src="/vip-cars-logo-mark.png"
                alt=""
                className={styles.brandMarkImg}
                width={1024}
                height={457}
              />
              <img
                src="/vip-cars-wordmark.png"
                alt="VIP CARS"
                className={styles.brandWordmarkImg}
                width={1024}
                height={58}
              />
            </Link>

            <p className={styles.aboutText}>
              VIP CARS is a pre-owned car dealership in Gandhipuram, Coimbatore, owning and
              selling its own inspected vehicles—backed by verified documents and clear guidance.
            </p>
          </div>

          <div>
            <h3 className={styles.colTitle}>Quick Links</h3>
            <ul className={styles.linkList}>
              <li>
                <Link to="/" className={styles.link}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/cars" className={styles.link}>
                  Buy Cars
                </Link>
              </li>
              <li>
                <Link to="/sell" className={styles.link}>
                  Sell / Exchange
                </Link>
              </li>
              <li>
                <Link to="/finance" className={styles.link}>
                  Finance Assistance
                </Link>
              </li>
              <li>
                <a
                  href="#why-us"
                  onClick={(event) => handleSectionClick(event, "why-us")}
                  className={styles.link}
                >
                  Why Choose Us
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(event) => handleSectionClick(event, "about")}
                  className={styles.link}
                >
                  About VIP CARS
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colTitle}>Services</h3>
            <ul className={styles.serviceList}>
              {SERVICES.map((service) => (
                <li key={service} className={styles.serviceItem}>
                  {service}
                </li>
              ))}
            </ul>
            <p className={styles.hours}>
              <strong>Opening Hours:</strong>
              <br />
              Mon – Sat, 9:30 AM – 7:30 PM
            </p>
          </div>

          <div id="showroom">
            <h3 className={styles.colTitle}>Contact &amp; Showroom</h3>
            <p className={styles.address}>
              <strong>VIP CARS</strong>
              <br />
              468 Ponnaiyan Street, Cross Cut Road,
              <br />
              Ram Nagar, Gandhipuram,
              <br />
              Coimbatore, Tamil Nadu 641009
            </p>

            <a
              href={SHOWROOM_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.directionsLink}
            >
              Get Directions
            </a>

            <div className={styles.phones}>
              {SHOWROOM_PHONES.map((phone) => (
                <a key={phone.href} href={phone.href} className={styles.phoneLink}>
                  <PhoneIcon />
                  <span>{phone.display}</span>
                </a>
              ))}
            </div>

            <div className={styles.socials} aria-label="VIP CARS social media">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappPill}
              >
                WhatsApp
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialBtn}
                aria-label="VIP CARS on Instagram"
              >
                <InstagramIcon />
              </a>

              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialBtn}
                aria-label="VIP CARS on YouTube"
              >
                <YouTubeIcon />
              </a>
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <span>Copyright © 2026 VIP CARS, Coimbatore. All Rights Reserved.</span>
          <div className={styles.legalLinks}>
            <button
              type="button"
              onClick={(event) => {
                lastTriggerRef.current = event.currentTarget;
                setLegalDoc("privacy");
              }}
              className={styles.legalBtn}
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={(event) => {
                lastTriggerRef.current = event.currentTarget;
                setLegalDoc("terms");
              }}
              className={styles.legalBtn}
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {legalDoc && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={closeLegal}
        >
          <div className={styles.modalCard} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalTop}>
              <h3 id="legal-modal-title">{LEGAL_COPY[legalDoc].title}</h3>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLegal}
                aria-label="Close legal dialog"
              >
                ×
              </button>
            </div>
            <p className={styles.modalBody}>{LEGAL_COPY[legalDoc].body}</p>
          </div>
        </div>
      )}
    </footer>
  );
}
