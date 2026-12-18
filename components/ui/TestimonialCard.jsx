import { Card } from "./Card";
import styles from "./TestimonialCard.module.css";

function BrandMarkIcon() {
  return (
    <svg className={styles.cardMark} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="25" height="25" rx="6" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M7.5 9.5L14 19.5L20.5 9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhotoPlaceholderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.5" cy="10" r="1.5" fill="currentColor" />
      <path
        d="M5 16l4.5-4.5 3.5 3.5 2.5-2.5L19 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TestimonialCard({
  customerName,
  customerImage,
  imageAlt,
  vehicleModel,
  location,
  review,
  rating,
  isPlaceholder = false,
  className,
}) {
  return (
    <Card padding="none" className={[styles.card, className].filter(Boolean).join(" ")}>
      <article className={styles.article}>
        <div className={styles.mediaLayer}>
          {customerImage ? (
            <img
              src={customerImage}
              alt={imageAlt || `${customerName || "Customer"} delivery`}
              className={styles.photoImg}
            />
          ) : (
            <div className={styles.photoPlaceholder} aria-hidden="true">
              <PhotoPlaceholderIcon />
              <span className={styles.photoLabel}>
                {isPlaceholder ? "Delivery photo placeholder" : "Photo unavailable"}
              </span>
            </div>
          )}
        </div>

        <div className={styles.topScrim} aria-hidden="true" />
        <div className={styles.bottomScrim} aria-hidden="true" />

        <div className={styles.cardBrand}>
          <BrandMarkIcon />
          <span className={styles.cardBrandName}>VIP CARS</span>
        </div>

        <div className={styles.overlayContent}>
          {vehicleModel && <span className={styles.modelPill}>{vehicleModel}</span>}
          {(customerName || location) && (
            <p className={styles.buyerName}>
              {customerName}
              {customerName && location && <span aria-hidden="true"> · </span>}
              {location && <span className={styles.buyerLocation}>{location}</span>}
            </p>
          )}
          {rating !== undefined && rating !== null && (
            <span className={styles.rating}>Rating: {rating} / 5</span>
          )}
          {review && <p className={styles.quote}>{review}</p>}
        </div>
      </article>
    </Card>
  );
}
