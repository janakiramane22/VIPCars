import { useEffect, useState, type FocusEvent, type MouseEvent } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import {
	LogIn,
	LogOut,
	Menu,
	PanelLeftClose,
	PanelLeftOpen,
	User,
	X,
} from "lucide-react";
import { Badge, Button } from "../../components/ui";
import { useAuth } from "../auth/useAuth";
import { ADMIN_NAV_GROUPS } from "../navigation";
import styles from "./AdminLayout.module.css";

const SIDEBAR_COLLAPSED_STORAGE_KEY = "vip_cars_admin_sidebar_collapsed";

interface TooltipState {
	label: string;
	top: number;
	left: number;
}

function getInitialCollapsedState(): boolean {
	try {
		return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "true";
	} catch {
		return false;
	}
}

export function AdminLayout() {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [sidebarCollapsed, setSidebarCollapsed] = useState(
		getInitialCollapsedState,
	);
	const [tooltip, setTooltip] = useState<TooltipState | null>(null);
	const [isLoggingOut, setIsLoggingOut] = useState(false);
	const [logoutError, setLogoutError] = useState<string | null>(null);
	const navigate = useNavigate();
	const {
		user,
		isBackendConnected,
		isPreviewMode = false,
		hasPermission,
		logout,
	} = useAuth();

	const visibleNavGroups = ADMIN_NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((item) => {
			if (item.managerOnly && user && user.role !== "manager") return false;
			return user && item.permission ? hasPermission(item.permission) : true;
		}),
	})).filter((group) => group.items.length > 0);

	const handleLogout = async (): Promise<void> => {
		if (!isBackendConnected || !user) return;
		setIsLoggingOut(true);
		setLogoutError(null);
		try {
			await logout();
			navigate("/login", { replace: true });
		} catch (err: unknown) {
			setLogoutError(
				err instanceof Error
					? err.message
					: "Unable to log out right now. Please try again.",
			);
		} finally {
			setIsLoggingOut(false);
		}
	};

	useEffect(() => {
		try {
			window.localStorage.setItem(
				SIDEBAR_COLLAPSED_STORAGE_KEY,
				String(sidebarCollapsed),
			);
		} catch {
			// Ignore storage write errors when browser storage is restricted
		}
	}, [sidebarCollapsed]);

	useEffect(() => {
		if (!mobileMenuOpen) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setMobileMenuOpen(false);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [mobileMenuOpen]);

	const showTooltip = (
		event: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
		label: string,
	) => {
		if (!sidebarCollapsed) return;
		const rect = event.currentTarget.getBoundingClientRect();
		setTooltip({
			label,
			top: rect.top + rect.height / 2,
			left: rect.right + 10,
		});
	};

	const hideTooltip = () => {
		setTooltip(null);
	};

	const handleToggleSidebar = () => {
		setTooltip(null);
		setSidebarCollapsed((prev) => !prev);
	};

	const renderSidebarContent = (isCollapsed: boolean) => (
		<div
			className={`${styles.sidebarInner} ${isCollapsed ? styles.sidebarCollapsed : ""}`}
		>
			<div className={styles.sidebarHeader}>
				{!isCollapsed && (
					<Link to="/" className={styles.brandLink}>
						<span aria-hidden="true" className={styles.brandBar} />
						<span className={styles.brandName}>VIP CARS</span>
						<span className={styles.adminTag}>ADMIN</span>
					</Link>
				)}
				<button
					type="button"
					onClick={handleToggleSidebar}
					onMouseEnter={(e) =>
						showTooltip(e, isCollapsed ? "Expand sidebar" : "Collapse sidebar")
					}
					onMouseLeave={hideTooltip}
					onFocus={(e) =>
						showTooltip(e, isCollapsed ? "Expand sidebar" : "Collapse sidebar")
					}
					onBlur={hideTooltip}
					aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
					aria-expanded={!isCollapsed}
					className={styles.collapseBtn}
				>
					{isCollapsed ? (
						<PanelLeftOpen size={18} aria-hidden="true" />
					) : (
						<PanelLeftClose size={18} aria-hidden="true" />
					)}
				</button>
				<button
					type="button"
					onClick={() => setMobileMenuOpen(false)}
					aria-label="Close navigation menu"
					className={styles.closeBtn}
				>
					<X size={20} />
				</button>
			</div>

			<nav aria-label="Admin navigation" className={styles.nav}>
				<div className={styles.navGroups}>
					{visibleNavGroups.map((group) => (
						<div key={group.groupLabel} className={styles.navGroup}>
							{!isCollapsed && (
								<p className={styles.groupLabel}>{group.groupLabel}</p>
							)}
							<ul className={styles.navList}>
								{group.items.map((item) => {
									const Icon = item.icon;
									return (
										<li key={item.to}>
											<NavLink
												to={item.to}
												end={item.end}
												onClick={() => setMobileMenuOpen(false)}
												onMouseEnter={(e) => showTooltip(e, item.label)}
												onMouseLeave={hideTooltip}
												onFocus={(e) => showTooltip(e, item.label)}
												onBlur={hideTooltip}
												aria-label={isCollapsed ? item.label : undefined}
												className={({ isActive }) =>
													isActive
														? `${styles.navLink} ${styles.navLinkActive}`
														: styles.navLink
												}
											>
												<Icon className={styles.navIcon} aria-hidden="true" />
												{!isCollapsed && (
													<span className={styles.navLabel}>{item.label}</span>
												)}
											</NavLink>
										</li>
									);
								})}
							</ul>
						</div>
					))}
				</div>
			</nav>

			<div className={styles.sidebarFooter}>
				{user ? (
					isCollapsed ? (
						<div
							tabIndex={0}
							onMouseEnter={(e) =>
								showTooltip(e, `${user.name} (${user.role})`)
							}
							onMouseLeave={hideTooltip}
							onFocus={(e) => showTooltip(e, `${user.name} (${user.role})`)}
							onBlur={hideTooltip}
							aria-label={`${user.name} (${user.role})`}
							className={styles.userCompact}
						>
							<User size={16} aria-hidden="true" />
						</div>
					) : (
						<div className={styles.userSummary}>
							<span className={styles.userName}>{user.name}</span>
							<span className={styles.userRole}>{user.role}</span>
						</div>
					)
				) : (
					<Link
						to="/login"
						onClick={() => setMobileMenuOpen(false)}
						onMouseEnter={(e) => showTooltip(e, "Sign in")}
						onMouseLeave={hideTooltip}
						onFocus={(e) => showTooltip(e, "Sign in")}
						onBlur={hideTooltip}
						aria-label={isCollapsed ? "Sign in" : undefined}
						className={styles.signInLink}
					>
						{!isCollapsed && <span>Sign in</span>}
						<LogIn className={styles.signInIcon} aria-hidden="true" />
					</Link>
				)}
			</div>
		</div>
	);

	return (
		<div className={styles.shell}>
			<aside
				className={`${styles.desktopSidebar} ${sidebarCollapsed ? styles.desktopSidebarCollapsed : ""}`}
			>
				{renderSidebarContent(sidebarCollapsed)}
			</aside>

			{sidebarCollapsed && tooltip && (
				<div
					role="tooltip"
					className={styles.tooltip}
					style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
				>
					{tooltip.label}
				</div>
			)}

			{mobileMenuOpen && (
				<div className={styles.mobileDrawerRoot}>
					<div
						aria-hidden="true"
						onClick={() => setMobileMenuOpen(false)}
						className={styles.mobileBackdrop}
					/>
					<aside className={styles.mobileAside}>
						{renderSidebarContent(false)}
					</aside>
				</div>
			)}

			<div
				className={`${styles.mainColumn} ${sidebarCollapsed ? styles.mainColumnCollapsed : ""}`}
			>
				<header className={styles.topbar}>
					<div className={styles.topbarLeft}>
						<button
							type="button"
							onClick={() => setMobileMenuOpen(true)}
							aria-label="Open navigation menu"
							aria-expanded={mobileMenuOpen}
							className={styles.menuBtn}
						>
							<Menu size={20} />
						</button>
						<span className={styles.mobileTitle}>VIP CARS Admin</span>
					</div>

					<div className={styles.topbarRight}>
						{logoutError && (
							<Badge variant="error">
								{logoutError}
							</Badge>
						)}
						<Badge
							variant={
								isPreviewMode
									? "accent"
									: isBackendConnected
										? "success"
										: "neutral"
							}
							mono
						>
							{isPreviewMode
								? "Local Preview Mode"
								: isBackendConnected
									? "API Connected"
									: "Backend: Not Connected"}
						</Badge>
						{user && isBackendConnected && (
							<Button
								type="button"
								variant="secondary"
								size="sm"
								disabled={isLoggingOut}
								isLoading={isLoggingOut}
								leftIcon={<LogOut size={14} aria-hidden="true" />}
								onClick={handleLogout}
							>
								{isLoggingOut ? "Logging Out…" : "Log Out"}
							</Button>
						)}
					</div>
				</header>

				<main className={styles.main}>
					<div className={styles.container}>
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
