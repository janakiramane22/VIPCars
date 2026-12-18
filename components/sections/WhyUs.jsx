import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";
import styles from "./WhyUs.module.css";

const ADVANTAGES = [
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

export function WhyUs() {
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number(entry.target.dataset.stepIndex);
          if (!Number.isNaN(idx)) {
            setActiveIdx(idx);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
    );

    for (const el of stepRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section id="why-us" className={styles.section} aria-label="Why choose VIP CARS">
      <div className={styles.inner}>
        <div className={styles.layout}>
          <div className={styles.stickyCol}>
            <span className={styles.eyebrow}>WHY VIP CARS</span>
            <h2 className={styles.title}>Clear information before you visit.</h2>
            <p className={styles.subtitle}>
              Every vehicle at our Coimbatore showroom goes through in-house inspection and
              document checks before listing.
            </p>

            <div className={styles.stickyMedia}>
              {ADVANTAGES.map((step, idx) => (
                <img
                  key={step.key}
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  className={[styles.stickyImg, idx === activeIdx && styles.stickyImgActive]
                    .filter(Boolean)
                    .join(" ")}
                />
              ))}
            </div>

            <div className={styles.introAction}>
              <Button variant="primary" onClick={() => navigate("/cars")}>
                Explore Available Cars
              </Button>
            </div>
          </div>

          <ol className={styles.list}>
            {ADVANTAGES.map((step, idx) => (
              <li
                key={step.key}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-step-index={idx}
                data-active={idx === activeIdx || undefined}
                className={styles.listItem}
                onMouseEnter={() => setActiveIdx(idx)}
              >
                <div className={styles.stepRow}>
                  <img
                    src={step.image}
                    alt={step.alt}
                    loading="lazy"
                    className={styles.mobileStepImg}
                  />
                  <h3 className={styles.itemTitle}>{step.title}</h3>
                  <p className={styles.itemDesc}>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
