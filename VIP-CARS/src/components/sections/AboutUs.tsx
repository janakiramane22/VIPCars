import { motion, useReducedMotion } from "motion/react";
import { telHref, whatsappLink } from "../../utils/contact";
import { formatOperatingHoursSummary, usePublicSettings } from "../../context/PublicSettingsContext";
import { scrollRevealProps } from "../../utils/motion";
import { Button } from "../ui/Button";
import styles from "./AboutUs.module.css";

export function AboutUs() {
  const { settings } = usePublicSettings();
  const prefersReduced = useReducedMotion();
  const phones = [settings.primaryPhone, ...settings.secondaryPhones].filter(Boolean);
  const hoursSummary = formatOperatingHoursSummary(settings.operatingHours.days);

  return (
    <section id="about" className={styles.section} aria-label={"Showroom and About VIP CARS"}>
      <motion.div className={styles.inner} {...scrollRevealProps(prefersReduced)}>
        <div className={styles.grid}>
          <div className={styles.photoWrap}>
            <img
              src="/vip/advantages/showroom.jpg"
              alt={"VIP CARS showroom in Gandhipuram, Coimbatore"}
              className={styles.photo}
            />
          </div>

          <div className={styles.copyCol}>
            <span className={styles.eyebrow}>{"OUR SHOWROOM"}</span>
            <h2 className={styles.title}>{"Visit VIP CARS in Gandhipuram, Coimbatore"}</h2>
            <p className={styles.lead}>
              {"Visit our Gandhipuram showroom to inspect cars in person, take a test drive, and check RC and service records with our team."}
            </p>

            <dl className={styles.details}>
              <div>
                <dt>{"Address"}</dt>
                <dd>{settings.fullAddress}</dd>
              </div>
              <div>
                <dt>{"Opening Hours"}</dt>
                <dd>{hoursSummary}</dd>
              </div>
              <div>
                <dt>{"Phone"}</dt>
                <dd className={styles.phoneRow}>
                  {phones.map((phone, idx) => (
                    <span key={phone}>
                      {idx > 0 && <span> · </span>}
                      <a href={telHref(phone)}>{phone}</a>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            <div className={styles.actions}>
              <Button variant="primary" href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                {"Get Directions →"}
              </Button>
              <Button
                variant="secondary"
                href={whatsappLink("Hi VIP CARS, I would like to visit your Gandhipuram, Coimbatore showroom.", settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {`WhatsApp ${settings.whatsappNumber}`}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
