import type { PublicTestimonial } from "../../services/publicTestimonialsApi";
import { BrandMark } from "../ui/BrandMark";
import styles from "./TestimonialsSection.module.css";

type Props = {
  item: PublicTestimonial;
};

export function TestimonialCard({ item }: Props) {
  const vehicleLabel = item.vehicleModel || item.vehiclePurchased;

  return (
    <article data-testimonial-card className={styles.card} lang={item.language}>
      <div className={styles.mediaLayer}>
        {item.photoUrl ? (
          <img
            src={item.photoUrl}
            alt={vehicleLabel ? `${item.customerName} — ${vehicleLabel}` : item.customerName}
            className={styles.photoImg}
            loading="lazy"
          />
        ) : (
          <div className={styles.photoPlaceholder}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 8.5A2.5 2.5 0 016.5 6h2l1.2-1.8h4.6L15.5 6h2A2.5 2.5 0 0120 8.5v9A2.5 2.5 0 0117.5 20h-11A2.5 2.5 0 014 17.5v-9z" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="12.5" r="3" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className={styles.photoLabel}>{"DELIVERY PHOTO PENDING"}</span>
          </div>
        )}
      </div>

      <div className={styles.topScrim} aria-hidden="true" />
      <div className={styles.bottomScrim} aria-hidden="true" />

      <div className={styles.cardBrand}>
        <BrandMark className={styles.cardMark} />
        <span className={styles.cardBrandName}>VIP CARS</span>
      </div>

      <div className={styles.cardOverlayContent}>
        {vehicleLabel && <span className={styles.modelPill}>{vehicleLabel}</span>}
        <h3 className={styles.buyerName}>{item.customerName}</h3>
        <p className={styles.quote}>{item.content}</p>
      </div>
    </article>
  );
}
