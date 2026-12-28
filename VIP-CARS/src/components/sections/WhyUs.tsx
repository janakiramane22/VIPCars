import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "../ui/Button";
import styles from "./WhyUs.module.css";

export function WhyUs({ onViewAllCars }: { onViewAllCars?: () => void }) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  const steps = [
    {
      key: "mechanic",
      title: "Mechanic inspection",
      desc: "Our showroom mechanic checks each vehicle, with written inspection notes shared where completed.",
      image: "/vip/advantages/mechanic.jpg",
      alt: "Mechanic inspecting a pre-owned vehicle",
    },
    {
      key: "documents",
      title: "Document checks",
      desc: "We check registration certificates (RC), insurance, and ownership details and show each car's status clearly.",
      image: "/vip/advantages/records.jpg",
      alt: "Registration and ownership documents",
    },
    {
      key: "history",
      title: "Service history & showroom visits",
      desc: "Available accident, service, and repair records are shared upfront. When prior records are unavailable, we state that clearly.",
      image: "/vip/advantages/showroom.jpg",
      alt: "Buyer inspecting a pre-owned car at the VIP CARS Coimbatore showroom",
    },
  ];

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number((entry.target as HTMLElement).dataset.stepIndex);
          if (!Number.isNaN(idx)) setActiveIdx(idx);
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: 0.1 },
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = steps[activeIdx] ?? steps[0];

  return (
    <section id="why-us" className={styles.section} aria-label={"Why VIP CARS"}>
      <div className={styles.inner}>
        <div className={styles.layout}>
          <div className={styles.stickyCol}>
            <span className={styles.eyebrow}>{"WHY VIP CARS"}</span>
            <h2 className={styles.title}>{"Clear information before you visit."}</h2>
            <p className={styles.subtitle}>
              {"Review vehicle specs, inspection status, and document records before you travel to our Coimbatore showroom."}
            </p>

            <div className={styles.stickyMedia}>
              <AnimatePresence initial={false}>
                <motion.img
                  key={current.image}
                  src={current.image}
                  alt={current.alt}
                  className={styles.stickyImg}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
            </div>

            {onViewAllCars && (
              <div className={styles.introAction}>
                <Button variant="secondary" onClick={onViewAllCars}>{"Explore Available Cars"}</Button>
              </div>
            )}
          </div>

          <ul className={styles.list}>
            {steps.map((item, idx) => (
              <li
                key={item.key}
                ref={(el) => { stepRefs.current[idx] = el; }}
                data-step-index={idx}
                data-active={idx === activeIdx || undefined}
                className={styles.listItem}
                onMouseEnter={() => setActiveIdx(idx)}
              >
                <img src={item.image} alt={item.alt} className={styles.mobileStepImg} />
                <div className={styles.stepRow}>
                  <h3 className={styles.itemTitle}>{item.title}</h3>
                  <p className={styles.itemDesc}>{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
