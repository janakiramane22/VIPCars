import { useState } from "react";
import { AlertCircle, Clock, Lock, ShieldAlert } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader, StatePanel } from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { AccountSecuritySection } from "./components/AccountSecuritySection";
import { BusinessProfileSection } from "./components/BusinessProfileSection";
import { ContactInfoSection } from "./components/ContactInfoSection";
import { FormOptionsSection } from "./components/FormOptionsSection";
import { NotificationPreferencesSection } from "./components/NotificationPreferencesSection";
import { OperatingHoursSection } from "./components/OperatingHoursSection";
import { RegionalPreferencesSection } from "./components/RegionalPreferencesSection";
import { ShowroomInfoSection } from "./components/ShowroomInfoSection";
import { SystemConfigurationSection } from "./components/SystemConfigurationSection";
import styles from "./Settings.module.css";
import { SETTINGS_SECTIONS } from "./types";

export function SettingsPage() {
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("settings.view");
	const hasManagePermission = usePermission("settings.manage");
	const canViewSettings = Boolean(user && hasViewPermission);
	const canManageSettings = Boolean(user && hasManagePermission);
	const [activeSection, setActiveSection] = useState("business-profile");

	const { status, data, error, refetch } = useApiRequest<Record<string, unknown>>(
		"/api/admin/settings",
		{ enabled: isBackendConnected && canViewSettings },
	);

	if (!canViewSettings) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Settings"
					description="Manage dealership information, regional preferences and administrative configuration."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have settings.view permission. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	const settingsPayload = status === "success" && data ? data : null;
	const isLoading = isBackendConnected && status === "loading";

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Settings"
				description="Manage dealership information, regional preferences and administrative configuration."
			/>

			{user && !canManageSettings && (
				<div className={shared.boundaryNotice}>
					<Lock size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>
						You have read-only access (settings.view). Editing settings requires
						settings.manage permission.
					</p>
				</div>
			)}

			{isBackendConnected && error && (
				<div role="alert" className={shared.boundaryNotice}>
					<AlertCircle
						size={16}
						className={shared.boundaryIcon}
						aria-hidden="true"
					/>
					<p>
						Unable to load saved settings from backend (
						{error.message || "Request error"}). Showing verified defaults.
					</p>
				</div>
			)}

			{isLoading ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading settings…"
					description="Fetching saved dealership configuration from the backend."
				/>
			) : (
				<div className={styles.layout}>
					<nav aria-label="Settings sections">
						<ul className={styles.navList}>
							{SETTINGS_SECTIONS.map((section) => {
								const isActive = activeSection === section.id;
								return (
									<li key={section.id} className={styles.navItem}>
										<button
											type="button"
											aria-current={isActive ? "page" : undefined}
											onClick={() => setActiveSection(section.id)}
											className={`${styles.navBtn} ${
												isActive ? styles.navBtnActive : ""
											}`}
										>
											{section.label}
										</button>
									</li>
								);
							})}
						</ul>
					</nav>

					<div className={styles.contentCol}>
						{activeSection === "business-profile" && (
							<BusinessProfileSection
								initialData={
									(settingsPayload?.businessProfile ??
										settingsPayload?.["business-profile"] ??
										null) as Record<string, unknown> | null
								}
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
								onSaved={() => refetch()}
							/>
						)}
						{activeSection === "contact-info" && (
							<ContactInfoSection
								initialData={
									(settingsPayload?.contactInfo ??
										settingsPayload?.["contact-info"] ??
										null) as Record<string, unknown> | null
								}
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
								onSaved={() => refetch()}
							/>
						)}
						{activeSection === "showroom-info" && (
							<ShowroomInfoSection
								initialData={
									(settingsPayload?.showroomInfo ??
										settingsPayload?.["showroom-info"] ??
										null) as Record<string, unknown> | null
								}
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
								onSaved={() => refetch()}
							/>
						)}
						{activeSection === "operating-hours" && (
							<OperatingHoursSection
								initialData={
									Array.isArray(
										settingsPayload?.operatingHours ??
											settingsPayload?.["operating-hours"],
									)
										? ((settingsPayload?.operatingHours ??
												settingsPayload?.["operating-hours"]) as Array<{
												day: string;
												isClosed: boolean;
												isVerified?: boolean;
												openTime: string;
												closeTime: string;
											}>)
										: null
								}
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
								onSaved={() => refetch()}
							/>
						)}
						{activeSection === "regional-preferences" && (
							<RegionalPreferencesSection
								initialData={
									(settingsPayload?.regionalPreferences ??
										settingsPayload?.["regional-preferences"] ??
										null) as Record<string, unknown> | null
								}
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
								onSaved={() => refetch()}
							/>
						)}
						{activeSection === "notifications" && (
							<NotificationPreferencesSection
								initialData={
									settingsPayload?.notifications ??
									settingsPayload?.notificationPreferences ??
									null
								}
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
								onSaved={() => refetch()}
							/>
						)}
						{activeSection === "account-security" && <AccountSecuritySection />}
						{activeSection === "system-config" && (
							<SystemConfigurationSection />
						)}
						{activeSection === "form-options" && (
							<FormOptionsSection
								canManage={canManageSettings}
								isBackendConnected={isBackendConnected}
							/>
						)}
					</div>
				</div>
			)}

			<div className={shared.boundaryNotice}>
				<ShieldAlert
					size={16}
					className={shared.boundaryIcon}
					aria-hidden="true"
				/>
				<p>
					Settings changes are validated in the frontend only until backend APIs
					are connected. Persistent storage, password updates, notification
					delivery, and audit logging require backend APIs and server-side RBAC
					enforcement.
				</p>
			</div>
		</div>
	);
}
