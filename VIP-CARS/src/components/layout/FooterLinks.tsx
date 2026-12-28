import { scrollToSection, scrollToTop } from "../../utils/scroll";
import styles from "./Footer.module.css";

type Props = {
  onBackHome?: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onViewAllCars?: () => void;
  onOpenSellCar?: () => void;
  onOpenFinance?: () => void;
};

export function FooterLinks({ onBackHome, onOpenSection, onViewAllCars, onOpenSellCar, onOpenFinance }: Props) {

  const handleAction = (fn?: () => void, fallbackId?: string) => (e: React.MouseEvent) => {
    if (fn) {
      e.preventDefault();
      fn();
    } else if (fallbackId) {
      scrollToSection(fallbackId)(e);
    }
  };

  return (
    <div>
      <h3 className={styles.colTitle}>{"Quick Links"}</h3>
      <ul className={styles.linkList}>
        <li>
          <a href="#/" onClick={onBackHome ? handleAction(onBackHome) : scrollToTop} className={styles.link}>
            {"Home"}
          </a>
        </li>
        <li>
          <a href="#/cars" onClick={handleAction(onViewAllCars, "cars")} className={styles.link}>
            {"Buy Cars"}
          </a>
        </li>
        <li>
          <a href="#/sell" onClick={handleAction(onOpenSellCar, "contact")} className={styles.link}>
            {"Sell Your Car"}
          </a>
        </li>
        <li>
          <a href="#/finance" onClick={handleAction(onOpenFinance, "finance")} className={styles.link}>
            {"Finance Assistance"}
          </a>
        </li>
        <li>
          <a
            href="#why-us"
            onClick={handleAction(onOpenSection ? () => onOpenSection("why-us") : undefined, "why-us")}
            className={styles.link}
          >
            {"Why Choose Us"}
          </a>
        </li>
        <li>
          <a
            href="#about"
            onClick={handleAction(onOpenSection ? () => onOpenSection("about") : undefined, "about")}
            className={styles.link}
          >
            {"About VIP CARS"}
          </a>
        </li>
      </ul>
    </div>
  );
}
