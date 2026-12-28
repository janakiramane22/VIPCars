import { Nav } from "../components/layout/Nav";
import { Footer } from "../components/layout/Footer";
import { ShowroomHero } from "../components/sections/ShowroomHero";
import { TrustBar } from "../components/sections/TrustBar";
import { NewArrivals } from "../components/sections/NewArrivals";
import { WhyUs } from "../components/sections/WhyUs";
import { Finance } from "../components/sections/Finance";
import { BuyerStories } from "../components/sections/BuyerStories";
import { TestimonialsSection } from "../components/sections/TestimonialsSection";
import { AboutUs } from "../components/sections/AboutUs";
import type { CarListing } from "../data/cars";
import styles from "./HomePage.module.css";

type Props = {
  carIndex: number;
  onChangeCarIndex: (nextIndex: number) => void;
  onBackHome: () => void;
  onOpenSection: (sectionId: "about" | "why-us") => void;
  onViewAllCars: () => void;
  onOpenSellCar: () => void;
  onOpenFinance: () => void;
  onSelectCar: (car: CarListing) => void;
};

export function HomePage({
  carIndex,
  onChangeCarIndex,
  onBackHome,
  onOpenSection,
  onViewAllCars,
  onOpenSellCar,
  onOpenFinance,
  onSelectCar,
}: Props) {
  return (
    <div className={styles.homePage}>
      <Nav
        theme="light"
        activeRoute="home"
        onBackHome={onBackHome}
        onOpenSection={onOpenSection}
        onViewAllCars={onViewAllCars}
        onOpenSellCar={onOpenSellCar}
        onOpenFinance={onOpenFinance}
      />
      <main>
        <ShowroomHero
          index={carIndex}
          onChangeIndex={onChangeCarIndex}
          onViewAllCars={onViewAllCars}
          onOpenSellCar={onOpenSellCar}
          onSelectCar={onSelectCar}
        />
        <TrustBar />
        <NewArrivals onViewAllCars={onViewAllCars} onSelectCar={onSelectCar} />
        <WhyUs onViewAllCars={onViewAllCars} />
        <Finance onOpenFinance={onOpenFinance} />
        <BuyerStories />
        <TestimonialsSection />
        <AboutUs />
      </main>
      <Footer
        onBackHome={onBackHome}
        onOpenSection={onOpenSection}
        onViewAllCars={onViewAllCars}
        onOpenSellCar={onOpenSellCar}
        onOpenFinance={onOpenFinance}
      />
    </div>
  );
}
