import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { PRIMARY_PHONE_HREF, whatsappLink } from "../../utils/contact";
import { MenuIcon, PhoneIcon, WhatsAppIcon } from "./NavIcons";
import styles from "./Header.module.css";

const WHATSAPP_HREF = whatsappLink("Hello VIP CARS, I would like to enquire about your vehicles.");

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuBtnRef = useRef(null);
  const closeBtnRef = useRef(null);

  const isCarsActive = location.pathname === "/cars" || location.pathname.startsWith("/cars/");

  const closeDrawer = useCallback((restoreFocus = true) => {
    setDrawerOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => menuBtnRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  function handleSectionLink(event, sectionId) {
    event.preventDefault();
    closeDrawer(false);

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: sectionId } });
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          to="/"
          className={styles.logo}
          onClick={() => closeDrawer(false)}
          aria-label="VIP CARS home"
        >
          <img
            src="/vip-cars-logo-mark.png"
            alt=""
            className={styles.logoMarkImg}
            width={1024}
            height={457}
          />
          <img
            src="/vip-cars-wordmark.png"
            alt="VIP CARS"
            className={styles.logoWordmarkImg}
            width={1024}
            height={58}
          />
        </Link>

        <nav className={styles.links} aria-label="Primary navigation">
          <NavLink
            to="/cars"
            className={({ isActive }) =>
              [styles.link, (isActive || isCarsActive) && styles.linkActive].filter(Boolean).join(" ")
            }
          >
            Buy
          </NavLink>
          <NavLink
            to="/sell"
            className={({ isActive }) =>
              [styles.link, isActive && styles.linkActive].filter(Boolean).join(" ")
            }
          >
            Sell
          </NavLink>
          <NavLink
            to="/finance"
            className={({ isActive }) =>
              [styles.link, isActive && styles.linkActive].filter(Boolean).join(" ")
            }
          >
            Finance
          </NavLink>
          <a
            href="#about"
            className={styles.link}
            onClick={(event) => handleSectionLink(event, "about")}
          >
            About Us
          </a>
          <a
            href="#contact"
            className={styles.link}
            onClick={(event) => handleSectionLink(event, "contact")}
          >
            Contact Us
          </a>
        </nav>

        <div className={styles.right}>
          <a className={styles.callPill} href={PRIMARY_PHONE_HREF}>
            Call
          </a>
          <a
            className={styles.whatsappPill}
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              [styles.adminBtn, isActive && styles.adminBtnActive].filter(Boolean).join(" ")
            }
          >
            Admin
          </NavLink>

          <a
            className={styles.callIconBtn}
            href={PRIMARY_PHONE_HREF}
            aria-label="Call 91506 14445"
          >
            <PhoneIcon />
          </a>
          <a
            className={styles.whatsappIconBtn}
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp VIP CARS"
          >
            <WhatsAppIcon />
          </a>
          <button
            ref={menuBtnRef}
            type="button"
            className={styles.menuBtn}
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            <MenuIcon open={drawerOpen} />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <>
          <div
            className={styles.drawerBackdrop}
            onClick={() => closeDrawer(true)}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className={styles.drawerTop}>
              <span className={styles.drawerTitle}>Menu</span>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => closeDrawer(true)}
                aria-label="Close navigation menu"
              >
                ×
              </button>
            </div>

            <nav className={styles.drawerLinks} aria-label="Mobile navigation links">
              <NavLink
                to="/cars"
                onClick={() => closeDrawer(false)}
                className={({ isActive }) =>
                  [styles.drawerLink, (isActive || isCarsActive) && styles.drawerLinkActive]
                    .filter(Boolean)
                    .join(" ")
                }
              >
                Buy
              </NavLink>
              <NavLink
                to="/sell"
                onClick={() => closeDrawer(false)}
                className={({ isActive }) =>
                  [styles.drawerLink, isActive && styles.drawerLinkActive].filter(Boolean).join(" ")
                }
              >
                Sell
              </NavLink>
              <NavLink
                to="/finance"
                onClick={() => closeDrawer(false)}
                className={({ isActive }) =>
                  [styles.drawerLink, isActive && styles.drawerLinkActive].filter(Boolean).join(" ")
                }
              >
                Finance
              </NavLink>
              <a
                href="#about"
                className={styles.drawerLink}
                onClick={(event) => handleSectionLink(event, "about")}
              >
                About Us
              </a>
              <a
                href="#contact"
                className={styles.drawerLink}
                onClick={(event) => handleSectionLink(event, "contact")}
              >
                Contact Us
              </a>
              <NavLink
                to="/admin"
                onClick={() => closeDrawer(false)}
                className={({ isActive }) =>
                  [styles.drawerLink, isActive && styles.drawerLinkActive].filter(Boolean).join(" ")
                }
              >
                Admin
              </NavLink>
            </nav>

            <div className={styles.drawerActions}>
              <a className={styles.drawerCall} href={PRIMARY_PHONE_HREF}>
                Call
              </a>
              <a
                className={styles.drawerWhatsapp}
                href={WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
