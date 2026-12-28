import { Link, Outlet } from "react-router";
import styles from "./AuthLayout.module.css";

export function AuthLayout() {
	return (
		<div className={styles.wrapper}>
			<div className={styles.inner}>
				<div className={styles.header}>
					<Link to="/" className={styles.brandLink}>
						<span aria-hidden="true" className={styles.brandBar} />
						<span className={styles.brandName}>VIP CARS</span>
					</Link>
					<span className={styles.adminTag}>ADMIN</span>
				</div>
				<main className={styles.card}>
					<Outlet />
				</main>
			</div>
		</div>
	);
}
