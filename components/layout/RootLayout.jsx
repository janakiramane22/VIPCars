import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./RootLayout.module.css";

export function RootLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className={styles.shell}>
      <Header />
      <main className={isHome ? styles.mainHome : styles.main}>
        {isHome ? (
          <Outlet />
        ) : (
          <div className="vip-container">
            <Outlet />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
