import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { useScrollLock } from "../../hooks/useScrollLock";
import { scrollToSection, scrollToTop } from "../../utils/scroll";
import { telHref, whatsappLink } from "../../utils/contact";
import { resolveAdminShortcutUrl } from "../../utils/adminShortcut";
import { NavDrawer } from "./NavDrawer";
import { MenuIcon, PhoneIcon, WhatsAppIcon } from "./NavIcons";
import styles from "./Nav.module.css";

export type NavTheme = "light" | "dark";
export type ActiveRoute = "home" | "all-cars" | "car-detail" | "sell-car" | "finance";

type Props = {
  theme: NavTheme;
  activeRoute?: ActiveRoute;
  onBackHome?: () => void;
  onOpenSection?: (id: "about" | "why-us") => void;
  onViewAllCars?: () => void;
  onOpenSellCar?: () => void;
  onOpenFinance?: () => void;
};

export function Nav({ theme, activeRoute, onBackHome, onOpenSection, onViewAllCars, onOpenSellCar, onOpenFinance }: Props) {
  const { settings } = usePublicSettings();
  const whatsappHref = whatsappLink("Hello VIP CARS, I would like to enquire about your vehicles.", settings.whatsappNumber);
  const callHref = telHref(settings.primaryPhone);
  const adminUrl = resolveAdminShortcutUrl();
  const [drawerOpen, setDrawerOpen] = useState(false);
  useScrollLock(drawerOpen);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const closeDrawer = useCallback((restoreFocus = true) => {
    setDrawerOpen(false);
    if (restoreFocus) requestAnimationFrame(() => menuBtnRef.current?.focus());
  }, []);

  const handleAction = (fn?: () => void, sectionId?: string) => (e: React.MouseEvent) => {
    closeDrawer(false);
    if (fn) {
      e.preventDefault();
      fn();
    } else if (sectionId) {
      scrollToSection(sectionId)(e);
    }
  };

  const handleContactClick = (e: React.MouseEvent) => {
    closeDrawer(false);
    if (!document.getElementById("contact")) {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("vip:reveal-footer"));
      return;
    }
    scrollToSection("contact")(e);
  };

  const isCarsActive = activeRoute === "all-cars" || activeRoute === "car-detail";

  return (
    <header className={styles.nav} data-nav data-theme={theme}>
      <div className={styles.inner}>
        <a
          className={styles.logo}
          href="#/"
          onClick={handleAction(onBackHome ?? scrollToTop)}
          aria-current={activeRoute === "home" ? "page" : undefined}
          aria-label="VIP CARS home"
        >
          <img src="/vip-cars-logo-mark.png" alt="" className={styles.logoMarkImg} width={1024} height={457} />
          <img src="/vip-cars-wordmark.png" alt="VIP CARS" className={styles.logoWordmarkImg} width={1024} height={58} />
        </a>

        <nav className={styles.links} aria-label="Primary navigation">
          <button type="button" className={styles.linkBtn} aria-current={isCarsActive ? "page" : undefined} onClick={handleAction(onViewAllCars)}>
            {"Buy"}
          </button>
          <button type="button" className={styles.linkBtn} aria-current={activeRoute === "sell-car" ? "page" : undefined} onClick={handleAction(onOpenSellCar)}>
            {"Sell"}
          </button>
          <button type="button" className={styles.linkBtn} aria-current={activeRoute === "finance" ? "page" : undefined} onClick={handleAction(onOpenFinance)}>
            {"Finance"}
          </button>
          <a className={styles.linkBtn} href="#about" onClick={handleAction(onOpenSection ? () => onOpenSection("about") : undefined, "about")}>
            {"About Us"}
          </a>
          <a className={styles.linkBtn} href="#contact" onClick={handleContactClick}>
            {"Contact Us"}
          </a>
        </nav>

        <div className={styles.right}>
          <a className={styles.callPill} href={callHref}>
            {"Call"}
          </a>
          <a className={styles.whatsappPill} href={whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          {adminUrl && (
            <a className={styles.adminBtn} href={adminUrl} target="_blank" rel="noopener noreferrer" aria-label={"Open Admin Portal"}>
              Admin
            </a>
          )}

          <a className={styles.callIconBtn} href={callHref} aria-label={`Call ${settings.primaryPhone}`}>
            <PhoneIcon />
          </a>
          <a className={styles.whatsappIconBtn} href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={"Chat on WhatsApp"}>
            <WhatsAppIcon />
          </a>
          <button
            ref={menuBtnRef}
            type="button"
            className={styles.menuBtn}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            onClick={() => (drawerOpen ? closeDrawer(true) : setDrawerOpen(true))}
          >
            <MenuIcon open={drawerOpen} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <NavDrawer adminUrl={adminUrl}
            activeRoute={activeRoute}
            callHref={callHref}
            whatsappHref={whatsappHref}
            onClose={closeDrawer}
            onAction={handleAction}
            onOpenSection={onOpenSection}
            onViewAllCars={onViewAllCars}
            onOpenSellCar={onOpenSellCar}
            onOpenFinance={onOpenFinance}
          />
        )}
      </AnimatePresence>
    </header>
  );
}
