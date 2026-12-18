import { useRef, useState } from "react";
import { CarOutline } from "../../components/ui/CarOutline";
import styles from "../../pages/CarDetails.module.css";
import { getEmptyGallerySlots, resolveCarPhotos } from "./galleryHelpers";

export function VehicleGallery({ car }) {
  const photos = resolveCarPhotos(car);
  const emptySlots = getEmptyGallerySlots(photos);
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedIds, setFailedIds] = useState({});
  const [touchStartX, setTouchStartX] = useState(null);
  const thumbTrackRef = useRef(null);
  const thumbRefs = useRef([]);

  const hasMultiple = photos.length >= 2;
  const safeIdx = activeIdx < photos.length ? activeIdx : 0;
  const activePhoto = photos[safeIdx];
  const activeViewLabel = activePhoto?.label ?? "";

  function scrollThumbIntoView(idx) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    thumbRefs.current[idx]?.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }

  function step(delta) {
    if (!hasMultiple) return;
    const nextIdx = (safeIdx + delta + photos.length) % photos.length;
    setActiveIdx(nextIdx);
    requestAnimationFrame(() => scrollThumbIntoView(nextIdx));
  }

  function selectThumb(idx) {
    if (idx === safeIdx || idx < 0 || idx >= photos.length) return;
    setActiveIdx(idx);
  }

  function scrollStrip(delta) {
    const track = thumbTrackRef.current;
    if (!track) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const distance = Math.max(180, Math.round(track.clientWidth * 0.65));
    track.scrollBy({
      left: delta * distance,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }

  const showMainImg = activePhoto && !failedIds[activePhoto.id];

  return (
    <section
      className={styles.galleryCard}
      aria-label="Vehicle photographs"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
      }}
      onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        if (touchStartX === null || !hasMultiple) return;
        const dx = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        if (dx < -45) step(1);
        else if (dx > 45) step(-1);
        setTouchStartX(null);
      }}
    >
      <div className={styles.mainStage}>
        {showMainImg ? (
          <img
            key={activePhoto.id}
            src={activePhoto.src}
            alt={
              activePhoto.alt ||
              `${car.year} ${car.brand} ${car.model} ${car.variant ?? ""} — ${activeViewLabel}`
            }
            className={styles.mainImg}
            onError={() =>
              setFailedIds((prev) => ({ ...prev, [activePhoto.id]: true }))
            }
          />
        ) : (
          <div className={styles.emptyStage} role="status">
            <CarOutline className={styles.carIcon} />
            <span className={styles.emptyTitle}>Vehicle photos coming soon</span>
          </div>
        )}

        {showMainImg && activeViewLabel && (
          <span className={styles.viewTag}>{activeViewLabel}</span>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              className={`${styles.galleryArrow} ${styles.prevArrow}`}
              onClick={() => step(-1)}
              aria-label="Previous photograph"
            >
              <span className={styles.galleryArrowSquare} aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path
                    d="M12.5 4.5L7 10l5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
            <button
              type="button"
              className={`${styles.galleryArrow} ${styles.nextArrow}`}
              onClick={() => step(1)}
              aria-label="Next photograph"
            >
              <span className={styles.galleryArrowSquare} aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path
                    d="M7.5 4.5L13 10l-5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          </>
        )}
      </div>

      <div className={styles.thumbStripWrap}>
        {hasMultiple && (
          <button
            type="button"
            className={`${styles.thumbNavBtn} ${styles.thumbNavPrev}`}
            onClick={() => scrollStrip(-1)}
            aria-label="Scroll thumbnails left"
          >
            <span className={styles.thumbNavCircle} aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M12.5 4.5L7 10l5.5 5.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        )}

        <div ref={thumbTrackRef} className={styles.thumbRow} aria-label="Image thumbnails">
          {photos.map((photo, idx) => {
            const viewLabel = photo.label;
            return (
              <button
                key={photo.id}
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                className={styles.thumbBtn}
                data-active={idx === safeIdx || undefined}
                aria-pressed={idx === safeIdx}
                onClick={() => selectThumb(idx)}
                aria-label={`${viewLabel} (${idx + 1}/${photos.length})`}
              >
                {failedIds[photo.id] ? (
                  <span className={styles.thumbFallback}>
                    <CarOutline className={styles.thumbIcon} />
                  </span>
                ) : (
                  <img
                    src={photo.src}
                    alt=""
                    className={styles.thumbImg}
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
                    }
                  />
                )}
                <span className={styles.thumbLabel}>{viewLabel}</span>
              </button>
            );
          })}

          {emptySlots.map((slot) => (
            <div key={`empty-${slot.viewType}`} className={styles.thumbEmpty} aria-hidden="true">
              <span className={styles.thumbEmptyBox}>
                <CarOutline className={styles.thumbIcon} />
              </span>
              <span className={styles.thumbEmptyLabel}>{slot.label}</span>
            </div>
          ))}
        </div>

        {hasMultiple && (
          <button
            type="button"
            className={`${styles.thumbNavBtn} ${styles.thumbNavNext}`}
            onClick={() => scrollStrip(1)}
            aria-label="Scroll thumbnails right"
          >
            <span className={styles.thumbNavCircle} aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none">
                <path
                  d="M7.5 4.5L13 10l-5.5 5.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
