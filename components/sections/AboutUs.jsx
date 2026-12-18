import { SHOWROOM_MAP_URL, SHOWROOM_PHONES, whatsappLink } from "../../utils/contact";
import { Button } from "../ui/Button";
import styles from "./AboutUs.module.css";

export function AboutUs() {
  return (
    <section id="about" className={styles.section} aria-label="Showroom and About VIP CARS">
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.photoWrap}>
            <img
              src="/vip/advantages/showroom.jpg"
              alt="VIP CARS showroom in Gandhipuram, Coimbatore"
              loading="lazy"
              className={styles.photo}
            />
          </div>

          <div>
            <span className={styles.eyebrow}>OUR SHOWROOM</span>
            <h2 className={styles.title}>Visit VIP CARS in Gandhipuram, Coimbatore</h2>
            <p className={styles.lead}>
              Visit our Gandhipuram showroom to inspect cars in person, take a test drive, and check
              RC and service records with our team.
            </p>

            <dl className={styles.details}>
              <div>
                <dt>Address</dt>
                <dd>
                  468 Ponnaiyan Street, Cross Cut Road, Ram Nagar, Gandhipuram, Coimbatore, Tamil
                  Nadu 641009
                </dd>
              </div>
              <div>
                <dt>Opening Hours</dt>
                <dd>Monday – Saturday, 9:30 AM – 7:30 PM</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd className={styles.phoneRow}>
                  {SHOWROOM_PHONES.map((phone, idx) => (
                    <span key={phone.href}>
                      {idx > 0 && <span aria-hidden="true"> · </span>}
                      <a href={phone.href}>{phone.display}</a>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            <div className={styles.actions}>
              <Button
                variant="primary"
                href={SHOWROOM_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get Directions
              </Button>
              <Button
                variant="secondary"
                href={whatsappLink(
                  "Hi VIP CARS, I would like to visit your Gandhipuram, Coimbatore showroom."
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp 91506 14445
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
