import { Link } from "react-router";
import { AlertCircle, CalendarClock, Clock, Eye } from "lucide-react";
import { Badge, Card, CardContent, CardHeader } from "../../../components/ui";
import { formatIndianDate } from "../../enquiries/utils/formatters";
import shared from "../../../styles/AdminFeature.module.css";
import type { DashboardFollowUpsResponse } from "../../../types/dashboard";
import styles from "../Dashboard.module.css";

export interface PendingFollowUpsCardProps {
	data: DashboardFollowUpsResponse | null;
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

export function PendingFollowUpsCard({
	data,
	isBackendConnected,
	isLoading = false,
	error = null,
}: PendingFollowUpsCardProps) {
	const summary = data?.summary ?? {
		totalPending: null,
		overdue: null,
		dueToday: null,
		upcoming: null,
	};
	const overdueItems = Array.isArray(data?.overdueItems) ? data.overdueItems : [];
	const upcomingItems = Array.isArray(data?.upcomingItems) ? data.upcomingItems : [];
	const combined = [...overdueItems, ...upcomingItems].slice(0, 6);

	return (
		<Card>
			<CardHeader
				title="Pending Follow-ups"
				description="Scheduled follow-up reminders across Sell Requests and Finance Enquiries."
				action={
					isBackendConnected && typeof summary.totalPending === "number" ? (
						<div className={styles.headerActions}>
							<Badge variant={(summary.overdue ?? 0) > 0 ? "error" : "neutral"}>
								Overdue: {summary.overdue ?? 0}
							</Badge>
							<Badge variant="accent">
								Due Today / Upcoming: {(summary.dueToday || 0) + (summary.upcoming || 0)}
							</Badge>
						</div>
					) : null
				}
			/>
			<CardContent>
				{combined.length === 0 ? (
					<div className={shared.emptyBox}>
						<span aria-hidden="true" className={shared.emptyIcon}>
							{isLoading ? (
								<Clock size={20} />
							) : error ? (
								<AlertCircle size={20} />
							) : (
								<CalendarClock size={20} />
							)}
						</span>
						<p className={shared.emptyTitle}>
							{!isBackendConnected
								? "Follow-up feed not connected"
								: isLoading
									? "Loading pending follow-ups…"
									: error
										? "Unable to load pending follow-ups"
										: "No pending follow-ups"}
						</p>
						<p className={shared.emptyDesc}>
							{!isBackendConnected
								? "Pending follow-up reminders will appear here once connected."
								: isLoading
									? "Checking scheduled follow-ups across Sell and Finance queues."
									: error
										? error.message || "An unexpected error occurred."
										: "All scheduled follow-ups are completed or none have been scheduled yet."}
						</p>
					</div>
				) : (
					<ul className={styles.timelineList}>
						{combined.map((item) => (
							<li key={item.id} className={styles.timelineItem}>
								<div className={styles.timelineLeft}>
									<span
										aria-hidden="true"
										className={
											item.followUpState === "Overdue"
												? shared.followUpDotOverdue
												: shared.followUpDotPending
										}
										style={{ marginTop: "0.4375rem" }}
									/>
									<div className={styles.timelineContent}>
										<div className={styles.timelineCategory}>
											{item.module === "sell" ? "Sell Request" : "Finance Enquiry"} ·{" "}
											{item.requestId} · {item.activityType}
										</div>
										<div className={styles.timelineSummary}>
											{item.customerName} — {item.note}
										</div>
									</div>
								</div>
								<div className={styles.timelineRight}>
									<Badge
										variant={
											item.followUpState === "Overdue" ? "error" : "accent"
										}
									>
										{item.followUpState} · {formatIndianDate(item.followUpDate)}
									</Badge>
									<Link to={item.to} className={shared.secondaryLinkBtnSm}>
										<Eye size={14} aria-hidden="true" />
										<span>Open</span>
									</Link>
								</div>
							</li>
						))}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}
