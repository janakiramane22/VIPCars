import { telHref, whatsappLink } from "../../utils/contact";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import styles from "./Footer.module.css";

export function FooterContact() {
  const { settings } = usePublicSettings();
  const phones = [settings.primaryPhone, ...settings.secondaryPhones].filter(Boolean);

  return (
    <div id="showroom">
      <h3 className={styles.colTitle}>{"Contact & Showroom"}</h3>
      <p className={styles.address}>
        <strong>{settings.showroomName || settings.dealershipName}</strong>
        <br />
        {settings.addressLine}
        <br />
        {settings.city}, {settings.state} {settings.pinCode}
      </p>

      <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className={styles.directionsLink}>
        {"Get Directions →"}
      </a>

      <div className={styles.phones}>
        {phones.map((phone) => (
          <a key={phone} href={telHref(phone)} className={styles.phoneLink}>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.2 2.5h2.4l1.1 2.8-1.4 1.1a8.2 8.2 0 004.3 4.3l1.1-1.4 2.8 1.1v2.4a1.2 1.2 0 01-1.3 1.2A10.8 10.8 0 012 3.8 1.2 1.2 0 013.2 2.5z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
            <span>{phone}</span>
          </a>
        ))}
      </div>

      <div className={styles.socials} aria-label={`${settings.dealershipName} social media`}>
        <a
          href={whatsappLink("", settings.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.whatsappPill}
        >
          WhatsApp
        </a>

        {settings.instagramUrl && (
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialBtn}
            aria-label={`${settings.dealershipName} on Instagram`}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="14.2" cy="5.8" r="0.9" fill="currentColor" />
            </svg>
          </a>
        )}

        {settings.youtubeUrl && (
          <a
            href={settings.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialBtn}
            aria-label={`${settings.dealershipName} on YouTube`}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="2.5" y="4.5" width="15" height="11" rx="3" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8.5 7.7v4.6l4-2.3-4-2.3z" fill="currentColor" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}
