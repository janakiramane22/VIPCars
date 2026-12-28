import { useAuth } from "../../../app/auth/useAuth";
import { Badge, Card, CardContent, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Settings.module.css";
import { WebsiteVehicleFiltersCard } from "./WebsiteVehicleFiltersCard";

export function SystemConfigurationSection() {
	const { isBackendConnected } = useAuth();

	return (
		<div className={styles.sysStack}>
			<Card>
				<CardHeader
					title="System Configuration"
					description="Dealership technical conventions and live service readiness."
				/>
				<CardContent>
					<dl className={shared.detailGrid2}>
						<div className={styles.sysTile}>
							<dt className={shared.detailLabel}>
								Inventory ID format convention
							</dt>
							<dd className={styles.sysValueMono}>
								VIP-[MODEL]-[COLOUR]-[NUMBER]
							</dd>
							<dd className={styles.sysSubMono}>
								Examples: VIP-NEX-WHT-01, VIP-CRE-GRY-01, VIP-CRE-GRY-02
							</dd>
							<p className={styles.sysNote}>
								Unique ID generation and permanent sequence enforcement belong to the backend database.
							</p>
						</div>

						<div className={styles.sysTile}>
							<dt className={shared.detailLabel}>
								Regional &amp; language defaults
							</dt>
							<dd className={styles.sysValueSans}>
								English (en) · INR (₹)
							</dd>
							<dd className={styles.sysSubMono}>Asia/Kolkata · DD/MM/YYYY</dd>
						</div>

						<div className={styles.sysTile}>
							<dt className={shared.detailLabel}>Backend connection status</dt>
							<dd className={styles.sysBadgeSingle}>
								<Badge variant={isBackendConnected ? "success" : "neutral"} mono>
									{isBackendConnected ? "API Connected" : "Not Connected"}
								</Badge>
							</dd>
						</div>

						<div className={styles.sysTile}>
							<dt className={shared.detailLabel}>
								Notification &amp; system status
							</dt>
							<dd className={styles.sysBadgeRow}>
								<Badge variant="neutral">Notifications: Pending Backend</Badge>
								<Badge variant="neutral">Persistence: Pending Backend</Badge>
							</dd>
						</div>
					</dl>
				</CardContent>
			</Card>

			<WebsiteVehicleFiltersCard />
		</div>
	);
}
