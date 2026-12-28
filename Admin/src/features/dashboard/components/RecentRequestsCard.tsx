import { Link, useNavigate } from "react-router";
import { AlertCircle, ArrowRight, Clock, Eye, Inbox } from "lucide-react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import type { BadgeVariant } from "../../../types/common";
import styles from "../Dashboard.module.css";
import type { RecentUnifiedRequestRow } from "../types";

function getRequestTypeVariant(type: string): BadgeVariant {
	if (type === "Sell") return "primary";
	if (type === "Buy Request") return "accent";
	return "neutral";
}

function getRequestStatusVariant(status: string): BadgeVariant {
	if (
		status === "Verified" ||
		status === "Converted to Inventory" ||
		status === "Vehicle Added" ||
		status === "Completed" ||
		status === "Interested"
	) {
		return "success";
	}
	if (status === "Rejected" || status === "Not Interested") {
		return "error";
	}
	if (
		status === "New" ||
		status === "Pending" ||
		status === "Under Review" ||
		status === "Contacted"
	) {
		return "primary";
	}
	return "neutral";
}

export interface RecentRequestsCardProps {
	items: RecentUnifiedRequestRow[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

export function RecentRequestsCard({
	items,
	isBackendConnected,
	isLoading = false,
	error = null,
}: RecentRequestsCardProps) {
	const navigate = useNavigate();

	return (
		<Card>
			<CardHeader
				title="Recent Requests"
				description="Latest Buy, Sell, and Finance Enquiry submissions."
				action={
					<div className={styles.headerActions}>
						<Link to="/buy-requests" className={shared.secondaryLinkBtnSm}>
							<span>View Buy Requests</span>
							<ArrowRight size={14} aria-hidden="true" />
						</Link>
						<Link to="/sell-requests" className={shared.secondaryLinkBtnSm}>
							<span>View Sell Requests</span>
							<ArrowRight size={14} aria-hidden="true" />
						</Link>
						<Link to="/finance-enquiries" className={shared.secondaryLinkBtnSm}>
							<span>View Finance Enquiries</span>
							<ArrowRight size={14} aria-hidden="true" />
						</Link>
					</div>
				}
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin920}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Customer</th>
							<th scope="col" className={shared.th}>Request Type</th>
							<th scope="col" className={shared.th}>Vehicle</th>
							<th scope="col" className={shared.th}>Date</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.thRight}>Action</th>
						</tr>
					</thead>
					<tbody>
						{items.length === 0 ? (
							<tr>
								<td colSpan={6} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											{isLoading ? (
												<Clock size={20} />
											) : error ? (
												<AlertCircle size={20} />
											) : (
												<Inbox size={20} />
											)}
										</span>
										<p className={shared.emptyTitle}>
											{!isBackendConnected
												? "Requests feed not connected"
												: isLoading
													? "Loading recent requests…"
													: error
														? "Unable to load recent requests"
														: "No customer requests yet"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Sell and Finance Enquiry submissions will appear here once connected."
												: isLoading
													? "Fetching the latest submissions from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "New Sell and Finance Enquiry submissions will appear here automatically."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							items.map((item) => (
								<tr
									key={item.key}
									className={`${shared.tableRow} ${styles.clickableRow}`}
									onClick={() => navigate(item.to)}
								>
									<td className={shared.td}>
										<div className={shared.tdPrimary}>{item.customerName}</div>
										{item.contact && item.contact !== "—" && (
											<div className={`${shared.tdSub} ${shared.tdMono}`}>
												{item.contact}
											</div>
										)}
									</td>
									<td className={shared.td}>
										<Badge variant={getRequestTypeVariant(item.requestType)}>
											{item.requestType}
										</Badge>
									</td>
									<td className={shared.tdPrimary}>{item.vehicleLabel}</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{item.dateFormatted}
									</td>
									<td className={shared.td}>
										<Badge variant={getRequestStatusVariant(item.status)}>
											{item.status}
										</Badge>
									</td>
									<td
										className={shared.tdRight}
										onClick={(e) => e.stopPropagation()}
									>
										<Link
											to={item.to}
											className={shared.secondaryLinkBtnSm}
										>
											<Eye size={14} aria-hidden="true" />
											<span>Review</span>
										</Link>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</Card>
	);
}
