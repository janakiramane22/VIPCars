import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { CarListing } from "../../data/cars";
import { CarOutline } from "../../components/ui/CarOutline";
import { slideTransition, slideVariants } from "../../utils/motion";
import { getEmptyGallerySlots, resolveCarPhotos } from "./galleryHelpers";
import styles from "../../pages/CarDetails.module.css";

export function VehicleGallery({ car }: { car: CarListing }) {
  const prefersReduced = useReducedMotion();
  const photos = resolveCarPhotos(car);
  const emptySlots = getEmptyGallerySlots(photos);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const thumbTrackRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setActiveIdx(0);
    setDirection(1);
  }, [car.id]);

  const hasMultiple = photos.length >= 2;
  const activePhoto = photos[activeIdx];
  const activeViewLabel = activePhoto ? activePhoto.label : "";

  const scrollThumbIntoView = (idx: number) => {
    thumbRefs.current[idx]?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "nearest", inline: "nearest" });
  };

  const step = (delta: number) => {
    if (!hasMultiple) return;
    const nextIdx = (activeIdx + delta + photos.length) % photos.length;
    setDirection(delta >= 0 ? 1 : -1);
    setActiveIdx(nextIdx);
    requestAnimationFrame(() => scrollThumbIntoView(nextIdx));
  };

  const selectThumb = (idx: number) => {
    if (idx === activeIdx || idx < 0 || idx >= photos.length) return;
    setDirection(idx > activeIdx ? 1 : -1);
    setActiveIdx(idx);
  };

  const scrollStrip = (delta: number) => {
    const track = thumbTrackRef.current;
    if (!track) return;
    const distance = Math.max(180, Math.round(track.clientWidth * 0.65));
    track.scrollBy({ left: delta * distance, behavior: prefersReduced ? "auto" : "smooth" });
  };

  return (
    <section
      className={styles.galleryCard}
      aria-label={"Vehicle photographs"}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
      onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchStartX === null || !hasMultiple) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        if (dx < -45) step(1);
        else if (dx > 45) step(-1);
        setTouchStartX(null);
      }}
    >
      <div className={styles.mainStage}>
        <AnimatePresence initial={false} custom={direction}>
          {activePhoto && !failedIds[activePhoto.id] ? (
            <motion.img key={activePhoto.id} custom={direction} src={activePhoto.src} alt={activePhoto.alt || `${car.year} ${car.brand} ${car.model} ${car.variant} — ${activeViewLabel}`} className={styles.mainImg} onError={() => setFailedIds((prev) => ({ ...prev, [activePhoto.id]: true }))} variants={slideVariants(prefersReduced)} initial="enter" animate="center" exit="exit" transition={slideTransition(prefersReduced)} />
          ) : (
            <div key="empty" className={styles.emptyStage} role="status">
              <CarOutline className={styles.carIcon} />
              <span className={styles.emptyTitle}>{"Vehicle photos coming soon"}</span>
            </div>
          )}
        </AnimatePresence>

        {activePhoto && !failedIds[activePhoto.id] && activeViewLabel && <span className={styles.viewTag}>{activeViewLabel}</span>}

        {hasMultiple && (
          <>
            <button type="button" className={`${styles.galleryArrow} ${styles.prevArrow}`} onClick={() => step(-1)} aria-label={"Previous photograph"}>
              <span className={styles.galleryArrowSquare} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            </button>
            <button type="button" className={`${styles.galleryArrow} ${styles.nextArrow}`} onClick={() => step(1)} aria-label={"Next photograph"}>
              <span className={styles.galleryArrowSquare} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            </button>
          </>
        )}
      </div>

      <div className={styles.thumbStripWrap}>
        {hasMultiple && (
          <button type="button" className={`${styles.thumbNavBtn} ${styles.thumbNavPrev}`} onClick={() => scrollStrip(-1)} aria-label={"Scroll thumbnails left"}>
            <span className={styles.thumbNavCircle} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          </button>
        )}

        <div ref={thumbTrackRef} className={styles.thumbRow} aria-label={"Image thumbnails"}>
          {photos.map((photo, idx) => {
            const viewLabel = photo.label;
            return (
              <button key={photo.id} ref={(el) => { thumbRefs.current[idx] = el; }} type="button" className={styles.thumbBtn} data-active={idx === activeIdx || undefined} aria-pressed={idx === activeIdx} onClick={() => selectThumb(idx)} aria-label={`${viewLabel} (${idx + 1}/${photos.length})`}>
                {failedIds[photo.id] ? <span className={styles.thumbFallback}><CarOutline className={styles.thumbIcon} /></span> : <img src={photo.src} alt="" className={styles.thumbImg} />}
                <span className={styles.thumbLabel}>{viewLabel}</span>
              </button>
            );
          })}
          {emptySlots.map((slot) => (
            <div key={`empty-${slot.viewType}`} className={styles.thumbEmpty} aria-hidden="true">
              <span className={styles.thumbEmptyBox}><CarOutline className={styles.thumbIcon} /></span>
              <span className={styles.thumbEmptyLabel}>{slot.label}</span>
            </div>
          ))}
        </div>

        {hasMultiple && (
          <button type="button" className={`${styles.thumbNavBtn} ${styles.thumbNavNext}`} onClick={() => scrollStrip(1)} aria-label={"Scroll thumbnails right"}>
            <span className={styles.thumbNavCircle} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          </button>
        )}
      </div>
    </section>
  );
}
