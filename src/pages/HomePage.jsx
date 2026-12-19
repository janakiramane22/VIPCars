import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AboutUs } from "../components/sections/AboutUs";
import { BuyerStories } from "../components/sections/BuyerStories";
import { Finance } from "../components/sections/Finance";
import { NewArrivals } from "../components/sections/NewArrivals";
import { ShowroomHero } from "../components/sections/ShowroomHero";
import { TestimonialsSection } from "../components/sections/TestimonialsSection";
import { TrustBar } from "../components/sections/TrustBar";
import { WhyUs } from "../components/sections/WhyUs";
import { Admin } from "../components/dashboard/Admin";
import styles from "./HomePage.module.css";

export function HomePage() {
  const location = useLocation();

  useEffect(() => {
    const sectionId = location.state?.scrollTo;
    if (!sectionId) return undefined;

    const frame = requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => cancelAnimationFrame(frame);
  }, [location.state]);

  return (
    <div className={styles.homePage}>
      <ShowroomHero />
      <TrustBar />
      <NewArrivals />
      <WhyUs />
      <Finance />
      <BuyerStories />
      <TestimonialsSection />
      <AboutUs />
      <Admin />
      
    </div>
  );
}
