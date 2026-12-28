import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { isPublicApiConfigured } from "../../services/publicVehicleApi";
import { fetchPublicTestimonials, type PublicTestimonial } from "../../services/publicTestimonialsApi";
import { scrollRevealProps } from "../../utils/motion";
import { TestimonialCard } from "./TestimonialCard";
import styles from "./TestimonialsSection.module.css";

export function TestimonialsSection() {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<PublicTestimonial[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isPublicApiConfigured);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    if (!isPublicApiConfigured) return;
    const controller = new AbortController();
    fetchPublicTestimonials(controller.signal)
      .then((loaded) => {
        setItems(loaded);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setItems([]);
        setIsLoading(false);
      });
    return () => controller.abort();
  }, []);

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
  }, [syncControls, items.length]);

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-testimonial-card]");
    const step = firstCard ? firstCard.offsetWidth + 16 : 359;
    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  if (isLoading || items.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      className={styles.section}
      aria-label={"Customer testimonials"}
    >
      <motion.div className={styles.inner} {...scrollRevealProps(prefersReduced)}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>{"CUSTOMER DELIVERIES"}</span>
          <h2 className={styles.title}>{"Real buyers, real deliveries."}</h2>
          <p className={styles.subtitle}>
            {"Verified delivery feedback shared with customer consent."}
          </p>
        </header>

        <div
          className={styles.carousel}
          role="region"
          aria-roledescription="carousel"
          aria-label={"Customer delivery stories"}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              scrollByCard(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              scrollByCard(1);
            }
          }}
        >
          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowPrev}`}
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
            aria-label={"Previous testimonials"}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M12.5 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div ref={trackRef} className={styles.track} onScroll={syncControls} tabIndex={0} aria-label={"Testimonials list"}>
            {items.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </div>

          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowNext}`}
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
            aria-label={"Next testimonials"}
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M7.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
