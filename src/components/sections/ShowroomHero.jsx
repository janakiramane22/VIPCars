import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAvailableVehicles, getShowroomVehicles } from "../../services/vehicleService";

const AVAILABLE_CARS = getAvailableVehicles();
const SHOWROOM_CARS = getShowroomVehicles();
import { Button } from "../ui/Button";
import { CarOutline } from "../ui/CarOutline";
import { StatusBadge } from "../ui/StatusBadge";
import { useShowroomPointer } from "./useShowroomPointer";
import styles from "./ShowroomHero.module.css";

function getStatusKind(status) {
  if (status === "Sold") return "sold";
  if (status === "Reserved") return "reserved";
  return "available";
}

export function ShowroomHero() {
  const navigate = useNavigate();
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const carParallaxRef = useRef(null);
  const progressRef = useRef(0);
  const wheelLockRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [failedIds, setFailedIds] = useState({});
  const [spotlightActive, setSpotlightActive] = useState(false);
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapabilities = () => {
      setFinePointer(pointerQuery.matches && !reducedQuery.matches);
    };

    syncCapabilities();
    pointerQuery.addEventListener("change", syncCapabilities);
    reducedQuery.addEventListener("change", syncCapabilities);
    return () => {
      pointerQuery.removeEventListener("change", syncCapabilities);
      reducedQuery.removeEventListener("change", syncCapabilities);
    };
  }, []);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = null;

    const updateProgress = () => {
      rafId = null;
      const track = trackRef.current;
      if (!track || reducedQuery.matches || window.innerWidth <= 900) {
        progressRef.current = 0;
        if (track) track.style.setProperty("--p", "0");
        setSpotlightActive(false);
        return;
      }

      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / maxScroll));
      progressRef.current = raw;
      track.style.setProperty("--p", raw.toFixed(4));
      setSpotlightActive(raw >= 0.45);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const { onMouseEnter, onMouseMove, onMouseLeave } = useShowroomPointer(
    finePointer,
    progressRef,
    stageRef,
    carParallaxRef
  );

  const brands = Array.from(new Set(AVAILABLE_CARS.map((car) => car.brand.toUpperCase())));
  const currentCar = SHOWROOM_CARS[index] ?? SHOWROOM_CARS[0];
  const hasMultiple = SHOWROOM_CARS.length > 1;

  function paginate(direction) {
    if (!hasMultiple) return;
    setIndex((prev) => (prev + direction + SHOWROOM_CARS.length) % SHOWROOM_CARS.length);
  }

  function selectSlide(nextIndex) {
    if (nextIndex === index) return;
    setIndex(nextIndex);
  }

  if (!currentCar) {
    return null;
  }

  const showFallback = !currentCar.image || failedIds[currentCar.id];

  return (
    <section
      id="hero-section"
      ref={trackRef}
      className={styles.heroTrack}
      aria-label="VIP CARS Coimbatore Showroom"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          paginate(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          paginate(1);
        }
      }}
    >
      <div
        ref={stageRef}
        className={styles.stageSticky}
        onMouseEnter={onMouseEnter}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchStartX === null) return;
          const dx = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
          if (dx < -45) paginate(1);
          else if (dx > 45) paginate(-1);
          setTouchStartX(null);
        }}
        onWheel={(event) => {
          if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 28) {
            return;
          }
          const now = Date.now();
          if (now - wheelLockRef.current < 360) return;
          wheelLockRef.current = now;
          paginate(event.deltaX > 0 ? 1 : -1);
        }}
      >
        <div className={styles.showroomBg} aria-hidden="true" />
        <div className={styles.scrim} aria-hidden="true" />

        <div className={styles.stageInner}>
          <div
            className={styles.copyCol}
            style={{ pointerEvents: spotlightActive ? "none" : "auto" }}
          >
            <span className={styles.eyebrow}>GANDHIPURAM, COIMBATORE</span>
            <h1 className={styles.headline}>
              Inspected used cars in Gandhipuram, Coimbatore.
            </h1>
            <p className={styles.lead}>
              Check vehicle details, inspection status, and finance options online before visiting
              our showroom.
            </p>

            <div className={styles.ctaRow}>
              <Button variant="primary" onClick={() => navigate("/cars")}>
                Browse cars
              </Button>
              <Button variant="secondary" onClick={() => navigate("/sell")}>
                Sell your car
              </Button>
            </div>

            <div className={styles.metaStrip}>
              <span className={styles.yearTag}>{currentCar.year}</span>
              <StatusBadge
                kind={getStatusKind(currentCar.status)}
                label={currentCar.status}
              />
              <span className={styles.carName}>
                {currentCar.brand} {currentCar.model}
              </span>
              <span className={styles.carPrice}>{currentCar.priceDisplay}</span>
              <Button
                variant="ghost"
                className={styles.viewCarBtn}
                onClick={() => navigate(`/cars/${encodeURIComponent(currentCar.id)}`)}
              >
                View this car
              </Button>
            </div>
          </div>

          <div
            className={styles.centerSpotlight}
            style={{ pointerEvents: spotlightActive ? "auto" : "none" }}
          >
            <h2 className={styles.spotHeadline}>Inspected cars, ready to drive.</h2>
            <p className={styles.spotMeta}>
              {currentCar.year} {currentCar.brand} {currentCar.model} ·{" "}
              {currentCar.km.toLocaleString("en-IN")} km · {currentCar.fuel} ·{" "}
              {currentCar.transmission} · {currentCar.priceDisplay}
            </p>
            <div className={styles.spotActions}>
              <Button
                variant="primary"
                onClick={() => navigate(`/cars/${encodeURIComponent(currentCar.id)}`)}
              >
                View this car
              </Button>
              <Button variant="secondary" onClick={() => navigate("/cars")}>
                Browse all cars
              </Button>
            </div>
          </div>

          <div className={styles.carLayer}>
            <div ref={carParallaxRef} className={styles.carParallax}>
              {showFallback ? (
                <CarOutline className={styles.carFallback} />
              ) : (
                <img
                  key={currentCar.id}
                  src={currentCar.image}
                  alt={`${currentCar.year} ${currentCar.brand} ${currentCar.model} ${currentCar.variant}`}
                  className={styles.carImg}
                  onError={() =>
                    setFailedIds((prev) => ({ ...prev, [currentCar.id]: true }))
                  }
                />
              )}
            </div>

            {hasMultiple && (
              <>
                <button
                  type="button"
                  className={`${styles.arrowBtn} ${styles.prevBtn}`}
                  onClick={() => paginate(-1)}
                  aria-label="Previous vehicle"
                >
                  <span className={styles.arrowCircle} aria-hidden="true">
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
                  className={`${styles.arrowBtn} ${styles.nextBtn}`}
                  onClick={() => paginate(1)}
                  aria-label="Next vehicle"
                >
                  <span className={styles.arrowCircle} aria-hidden="true">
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

            <span className="sr-only" aria-live="polite">
              {`${index + 1} / ${SHOWROOM_CARS.length}: ${currentCar.year} ${currentCar.brand} ${currentCar.model}`}
            </span>
          </div>

          <div className={styles.brandMarquee} aria-label="Available vehicle brands">
            <div className={styles.brandTrack}>
              {[0, 1].map((dup) => (
                <ul
                  key={dup}
                  className={styles.brandList}
                  aria-hidden={dup === 1 || undefined}
                >
                  {brands.map((brandName) => (
                    <li key={`${dup}-${brandName}`} className={styles.brandItem}>
                      {brandName}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>

          {hasMultiple && (
            <div className={styles.dots} role="tablist" aria-label="Select featured vehicle">
              {SHOWROOM_CARS.map((car, i) => (
                <button
                  key={car.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`${car.year} ${car.brand} ${car.model}`}
                  className={styles.dot}
                  data-active={i === index || undefined}
                  onClick={() => selectSlide(i)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
