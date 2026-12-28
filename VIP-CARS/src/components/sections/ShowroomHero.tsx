import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { type CarListing } from "../../data/cars";
import { usePublicInventory } from "../../context/PublicInventoryContext";
import { slideTransition, slideVariants } from "../../utils/motion";
import { useShowroomPointer } from "./useShowroomPointer";
import { Button } from "../ui/Button";
import { CarOutline } from "../ui/CarOutline";
import { StatusBadge, type BadgeKind } from "../ui/StatusBadge";
import styles from "./ShowroomHero.module.css";

type Props = {
  index: number; onChangeIndex: (nextIndex: number) => void;
  onViewAllCars: () => void; onOpenSellCar: () => void; onSelectCar: (car: CarListing) => void;
};

export function ShowroomHero({ index, onChangeIndex, onViewAllCars, onOpenSellCar, onSelectCar }: Props) {
  const { availableCars, showroomCars } = usePublicInventory();
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLElement>(null);
  const wheelLockRef = useRef(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth <= 900 : false));
  const [finePointer, setFinePointer] = useState(() => (typeof window !== "undefined" ? window.matchMedia("(hover: hover) and (pointer: fine)").matches : false));
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [spotlightActive, setSpotlightActive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const pmq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => { setIsMobile(mq.matches); setFinePointer(pmq.matches); };
    sync();
    mq.addEventListener("change", sync);
    pmq.addEventListener("change", sync);
    return () => { mq.removeEventListener("change", sync); pmq.removeEventListener("change", sync); };
  }, []);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.45, restDelta: 0.0005 });
  const activeProgress = prefersReduced ? scrollYProgress : smoothProgress;
  const pointer = useShowroomPointer(finePointer && !prefersReduced, activeProgress);
  useEffect(() => scrollYProgress.on("change", (v) => setSpotlightActive(v >= 0.45)), [scrollYProgress]);

  const copyOpacity = useTransform(activeProgress, [0, 0.35], [1, 0]);
  const copyY = useTransform(activeProgress, [0, 0.35], [0, -24]);
  const bgOpacity = useTransform(activeProgress, [0.06, 0.55], [1, 0]);
  const carX = useTransform(activeProgress, [0.05, 0.85], ["0%", isMobile ? "0%" : "-35%"]);
  const carY = useTransform(activeProgress, [0.05, 0.85], ["0%", isMobile ? "10%" : "8%"]);
  const carScale = useTransform(activeProgress, [0.05, 0.85], [1, isMobile ? 0.86 : 0.78]);
  const spotOpacity = useTransform(activeProgress, [0.45, 0.85], [0, 1]);
  const spotY = useTransform(activeProgress, [0.45, 0.85], [18, 0]);

  const heroCars = showroomCars.length > 0 ? showroomCars : availableCars;
  const brands = Array.from(new Set(availableCars.map((c) => c.brand.toUpperCase())));
  const currentCar = heroCars[index] ?? heroCars[0] ?? null;
  const hasMultiple = heroCars.length > 1;
  const statusKind: BadgeKind = currentCar?.status === "Sold" ? "sold" : currentCar?.status === "Reserved" ? "reserved" : "available";
  const statusLabel = currentCar?.status === "Sold" ? "Sold" : currentCar?.status === "Reserved" ? "Reserved" : "Available";

  const paginate = (dir: 1 | -1) => {
    if (!hasMultiple) return;
    setDirection(dir);
    onChangeIndex((index + dir + heroCars.length) % heroCars.length);
  };
  const selectSlide = (nextIdx: number) => {
    if (nextIdx === index) return;
    setDirection(nextIdx > index ? 1 : -1);
    onChangeIndex(nextIdx);
  };

  return (
    <section id="hero-section" ref={trackRef} className={styles.heroTrack} data-reduced={prefersReduced || undefined} aria-label={"VIP CARS Coimbatore Showroom"} onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); paginate(-1); } else if (e.key === "ArrowRight") { e.preventDefault(); paginate(1); } }}>
      <div ref={pointer.stageRef} className={styles.stageSticky} onMouseEnter={pointer.onMouseEnter} onMouseMove={pointer.onMouseMove} onMouseLeave={pointer.onMouseLeave} onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)} onTouchEnd={(e) => { if (touchStartX === null) return; const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX; if (dx < -45) paginate(1); else if (dx > 45) paginate(-1); setTouchStartX(null); }} onWheel={(e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 28) return; const now = Date.now(); if (now - wheelLockRef.current < 360) return; wheelLockRef.current = now; paginate(e.deltaX > 0 ? 1 : -1); }}>
        <motion.div className={styles.showroomBg} style={prefersReduced ? undefined : { opacity: bgOpacity }} aria-hidden="true" />
        <div className={styles.scrim} aria-hidden="true" />

        <div className={styles.stageInner}>
          <motion.div className={styles.copyCol} style={prefersReduced ? undefined : { opacity: copyOpacity, y: copyY, pointerEvents: spotlightActive ? "none" : "auto" }}>
            <span className={styles.eyebrow}>{"GANDHIPURAM, COIMBATORE"}</span>
            <h1 className={styles.headline}>{"Inspected used cars in Gandhipuram, Coimbatore."}</h1>
            <p className={styles.lead}>{"Check vehicle details, inspection status, and finance options online before visiting our showroom."}</p>
            <div className={styles.ctaRow}>
              <Button variant="primary" onClick={onViewAllCars}>{"Browse cars"}</Button>
              <Button variant="secondary" onClick={onOpenSellCar}>{"Sell your car"}</Button>
            </div>
            {currentCar && <div className={styles.metaStrip}>
              <span className={styles.yearTag}>{currentCar.year}</span>
              <StatusBadge kind={statusKind} label={statusLabel} />
              <span className={styles.carName}>{currentCar.brand} {currentCar.model}</span>
              <span className={styles.carPrice}>{currentCar.priceDisplay}</span>
              <Button variant="ghost" className={styles.viewCarBtn} onClick={() => onSelectCar(currentCar)}>{"View this car →"}</Button>
            </div>}
          </motion.div>

          <motion.div className={styles.centerSpotlight} style={prefersReduced ? { opacity: 1 } : { opacity: spotOpacity, y: spotY, pointerEvents: spotlightActive || prefersReduced ? "auto" : "none" }}>
            <h2 className={styles.spotHeadline}>{"Inspected cars, ready to drive."}</h2>
            {currentCar && <>
              <p className={styles.spotMeta}>{currentCar.year} {currentCar.brand} {currentCar.model} · {currentCar.km.toLocaleString("en-IN")} km · {currentCar.fuel} · {currentCar.priceDisplay} · {"Gandhipuram, Coimbatore"}</p>
              <div className={styles.spotActions}>
                <Button variant="primary" className={styles.spotPrimaryBtn} onClick={() => onSelectCar(currentCar)}>{"View this car →"}</Button>
                <Button variant="secondary" onClick={onViewAllCars}>{"Browse cars"}</Button>
              </div>
            </>}
          </motion.div>

          <motion.div className={styles.carLayer} style={prefersReduced ? undefined : { x: carX, y: carY, scale: carScale }}>
            <div ref={pointer.carParallaxRef} className={styles.carParallax}>
              <AnimatePresence initial={false} custom={direction}>
                {!currentCar || !currentCar.image || failedIds[currentCar.id] ? (
                  <div key={`${currentCar?.id ?? "empty"}-fallback`} className={styles.carFallback} aria-hidden="true"><CarOutline /></div>
                ) : (
                  <motion.img key={currentCar.id} custom={direction} src={currentCar.image} alt={`${currentCar.year} ${currentCar.brand} ${currentCar.model} ${currentCar.variant}`} className={styles.carImg} onError={() => setFailedIds((prev) => ({ ...prev, [currentCar.id]: true }))} variants={slideVariants(prefersReduced)} initial="enter" animate="center" exit="exit" transition={slideTransition(prefersReduced)} />
                )}
              </AnimatePresence>
            </div>
            {hasMultiple && <>
              <motion.button type="button" className={`${styles.arrowBtn} ${styles.prevBtn}`} style={prefersReduced ? undefined : { opacity: copyOpacity }} onClick={() => paginate(-1)} aria-label={"Previous vehicle"}>
                <span className={styles.arrowCircle} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </motion.button>
              <motion.button type="button" className={`${styles.arrowBtn} ${styles.nextBtn}`} style={prefersReduced ? undefined : { opacity: copyOpacity }} onClick={() => paginate(1)} aria-label={"Next vehicle"}>
                <span className={styles.arrowCircle} aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              </motion.button>
            </>}
            {currentCar && <span className="sr-only" aria-live="polite">{`${index + 1} / ${heroCars.length}: ${currentCar.year} ${currentCar.brand} ${currentCar.model}`}</span>}
          </motion.div>

          <motion.div className={styles.brandMarquee} style={prefersReduced ? undefined : { opacity: spotOpacity }} aria-label={"Available vehicle brands"}>
            <div className={styles.brandTrack}>
              {[0, 1].map((dup) => (
                <ul key={dup} className={styles.brandList} aria-hidden={dup === 1 || undefined}>{brands.map((b) => <li key={`${dup}-${b}`} className={styles.brandItem}>{b}</li>)}</ul>
              ))}
            </div>
          </motion.div>

          {hasMultiple && (
            <motion.div className={styles.dots} style={prefersReduced ? undefined : { opacity: copyOpacity }} role="tablist" aria-label={"Select featured vehicle"}>
              {heroCars.map((car, i) => (
                <button key={car.id} type="button" role="tab" aria-selected={i === index} aria-label={`${car.year} ${car.brand} ${car.model}`} className={styles.dot} data-active={i === index || undefined} onClick={() => selectSlide(i)} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
