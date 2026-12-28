import { Link } from "react-router";
import { Activity, AlertCircle, Clock, Eye } from "lucide-react";
import { Card, CardContent, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Dashboard.module.css";
import type { RecentActivityEvent } from "../types";

export interface RecentActivityCardProps {
	events: RecentActivityEvent[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

export function RecentActivityCard({
	events,
	isBackendConnected,
	isLoading = false,
	error = null,
}: RecentActivityCardProps) {
	return (
		<Card>
			<CardHeader
				title="Recent Activity"
				description="Chronological log of recorded dealership events."
			/>
			<CardContent>
				{events.length === 0 ? (
					<div className={shared.emptyBox}>
						<span aria-hidden="true" className={shared.emptyIcon}>
							{isLoading ? (
								<Clock size={20} />
							) : error ? (
								<AlertCircle size={20} />
							) : (
								<Activity size={20} />
							)}
						</span>
						<p className={shared.emptyTitle}>
							{!isBackendConnected
								? "Activity feed not connected"
								: isLoading
									? "Loading recent activity…"
									: error
										? "Unable to load recent activity"
										: "No recorded activity yet"}
						</p>
						<p className={shared.emptyDesc}>
							{!isBackendConnected
								? "Recorded vehicle and request events will appear here once the backend is connected."
								: isLoading
									? "Checking recorded dealership events."
									: error
										? error.message || "An unexpected error occurred."
										: "Events appear automatically when vehicles are added or updated, or requests are verified or converted."}
						</p>
					</div>
				) : (
					<ul className={styles.timelineList}>
						{events.map((event) => (
							<li key={event.id} className={styles.timelineItem}>
								<div className={styles.timelineLeft}>
									<span aria-hidden="true" className={styles.timelineDot} />
									<div className={styles.timelineContent}>
										<div className={styles.timelineCategory}>{event.category}</div>
										<div className={styles.timelineSummary}>{event.summary}</div>
									</div>
								</div>
								<div className={styles.timelineRight}>
									<span className={styles.timelineDate}>{event.dateFormatted}</span>
									{event.to && (
										<Link to={event.to} className={shared.secondaryLinkBtnSm}>
											<Eye size={14} aria-hidden="true" />
											<span>Open</span>
										</Link>
									)}
								</div>
							</li>
						))}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}
