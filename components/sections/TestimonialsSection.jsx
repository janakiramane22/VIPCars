import { useCallback, useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "../../data/testimonials";
import { TestimonialCard } from "../ui/TestimonialCard";
import styles from "./TestimonialsSection.module.css";

export function TestimonialsSection() {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    syncControls();
    window.addEventListener("resize", syncControls, { passive: true });
    return () => window.removeEventListener("resize", syncControls);
  }, [syncControls]);

  function scrollByCard(direction) {
    const el = trackRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const firstCard = el.querySelector("[data-testimonial-card]");
    const step = firstCard ? firstCard.offsetWidth + 16 : 359;
    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }

  return (
    <section id="testimonials" className={styles.section} aria-label="Customer testimonials">
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>CUSTOMER DELIVERIES</span>
          <h2 className={styles.title}>Real buyers, real deliveries.</h2>
          <p className={styles.subtitle}>
            Delivery feedback from buyers at our Gandhipuram, Coimbatore showroom. Development
            placeholders shown until client-approved stories are supplied.
          </p>
        </header>

        <div
          className={styles.carousel}
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer delivery stories"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              scrollByCard(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              scrollByCard(1);
            }
          }}
        >
          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowPrev}`}
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
            aria-label="Previous testimonials"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M12.5 5l-5 5 5 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            ref={trackRef}
            className={styles.track}
            tabIndex={0}
            onScroll={syncControls}
            aria-label="Customer testimonial cards"
          >
            {TESTIMONIALS.map((item) => (
              <div key={item.id} data-testimonial-card className={styles.cardItem}>
                <TestimonialCard
                  customerName={item.customerName}
                  customerImage={item.photoSrc}
                  imageAlt={item.photoAlt}
                  vehicleModel={item.vehicleModel}
                  location={item.location}
                  review={item.quote}
                  isPlaceholder={item.isPlaceholder}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowNext}`}
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
            aria-label="Next testimonials"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M7.5 5l5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
