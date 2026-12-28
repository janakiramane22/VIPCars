import { useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, ChevronDown, ChevronRight, History } from "lucide-react";
import type { BadgeVariant, CustomerProfileSummary } from "../../types/common";
import { formatIndianDate } from "../../features/enquiries/utils/formatters";
import { Badge } from "./Badge";
import { Card } from "./Card";
import styles from "./CustomerHistoryAccordion.module.css";

export interface PreviousCustomerRequestItem {
	id: string;
	module?: string;
	requestType: string;
	status: string;
	vehicleLabel?: string;
	submittedAt?: string;
	to?: string;
	isArchived?: boolean;
}

export interface CombinedCustomerHistoryData {
	isRepeatCustomer?: boolean;
	previousRequests?: PreviousCustomerRequestItem[];
}

export interface CustomerProfileInsight extends Partial<CustomerProfileSummary> {
	customerId: string;
	totalEnquiries?: number;
	firstEnquiryAt?: string;
	hasNameMismatch?: boolean;
	observedNames?: string[];
	canViewCustomerProfile?: boolean;
}

export interface CustomerHistoryAccordionProps {
	history?: CombinedCustomerHistoryData | unknown;
	customerProfile?: CustomerProfileInsight | null;
}

function getStatusVariant(status: string): BadgeVariant {
	if (
		status === "Eligible" ||
		status === "Verified" ||
		status === "Converted to Inventory" ||
		status === "Vehicle Added"
	) {
		return "success";
	}
	if (status === "Not Eligible" || status === "Rejected") {
		return "error";
	}
	if (status === "Pending Review" || status === "Pending" || status === "Under Review") {
		return "accent";
	}
	return "neutral";
}

export function CustomerHistoryAccordion({
	history,
	customerProfile = null,
}: CustomerHistoryAccordionProps) {
	const [expanded, setExpanded] = useState(false);
	const [showAll, setShowAll] = useState(false);

	const historyObj =
		history && typeof history === "object"
			? (history as CombinedCustomerHistoryData)
			: undefined;
	const previousRequests = Array.isArray(historyObj?.previousRequests)
		? historyObj.previousRequests
		: [];
	const total = previousRequests.length;
	const visibleItems = showAll ? previousRequests : previousRequests.slice(0, 3);
	const countLabel = `${total} ${total === 1 ? "Request" : "Requests"}`;

	return (
		<Card>
			<div className={styles.wrap}>
				<button
					type="button"
					className={styles.toggleBtn}
					aria-expanded={expanded}
					onClick={() => setExpanded((prev) => !prev)}
				>
					<span className={styles.titleRow}>
						<History size={16} aria-hidden="true" />
						<span className={styles.titleText}>
							Customer History ({countLabel})
						</span>
						{historyObj?.isRepeatCustomer && (
							<Badge variant="accent">Repeat Customer</Badge>
						)}
					</span>
					{expanded ? (
						<ChevronDown size={16} aria-hidden="true" />
					) : (
						<ChevronRight size={16} aria-hidden="true" />
					)}
				</button>

				{expanded && (
					<div className={styles.panel}>
						{customerProfile && (
							<div
								style={{
									marginBottom: "12px",
									paddingBottom: "10px",
									borderBottom: "1px solid var(--admin-border-subtle, #e5e7eb)",
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									gap: "8px",
									flexWrap: "wrap",
								}}
							>
								<div
									style={{
										display: "flex",
										alignItems: "center",
										gap: "8px",
										flexWrap: "wrap",
										fontSize: "0.85rem",
									}}
								>
									<strong>Customer ID: {customerProfile.customerId}</strong>
									<span>
										· {customerProfile.totalEnquiries ?? 0} permitted enquiries
									</span>
									{customerProfile.firstEnquiryAt && (
										<span>
											· First: {formatIndianDate(customerProfile.firstEnquiryAt)}
										</span>
									)}
									{customerProfile.hasNameMismatch && (
										<Badge variant="accent">
											<AlertTriangle size={12} aria-hidden="true" />{" "}
											Names: {(customerProfile.observedNames || []).join(", ")}
										</Badge>
									)}
								</div>
								{customerProfile.canViewCustomerProfile && (
									<Link
										to={`/customers/${encodeURIComponent(customerProfile.customerId)}`}
										className={styles.openBtn}
									>
										View Customer History
									</Link>
								)}
							</div>
						)}
						{total === 0 ? (
							<p className={styles.emptyText}>
								No previous Sell or Finance requests found for this mobile number.
							</p>
						) : (
							<>
								<ul className={styles.list}>
									{visibleItems.map((item) => (
										<li
											key={`${item.module ?? "req"}-${item.id}`}
											className={styles.row}
										>
											<div className={styles.rowMain}>
												<div className={styles.rowTop}>
													{item.to && !item.isArchived ? (
														<Link to={item.to} className={styles.idLink}>
															{item.id}
														</Link>
													) : (
														<span className={styles.idMono}>{item.id}</span>
													)}
													<Badge variant="neutral">{item.requestType}</Badge>
													<Badge variant={getStatusVariant(item.status)}>
														{item.status}
													</Badge>
													{item.isArchived && (
														<Badge variant="neutral">Archived</Badge>
													)}
												</div>
												<div className={styles.rowMeta}>
													<span className={styles.vehicleText}>
														{item.vehicleLabel}
													</span>
													<span className={styles.dateText}>
														{formatIndianDate(item.submittedAt)}
													</span>
												</div>
											</div>
											{item.to && !item.isArchived && (
												<Link to={item.to} className={styles.openBtn}>
													View
												</Link>
											)}
										</li>
									))}
								</ul>

								{total > 3 && !showAll && (
									<div className={styles.footer}>
										<button
											type="button"
											className={styles.viewAllBtn}
											onClick={() => setShowAll(true)}
										>
											View All ({total})
										</button>
									</div>
								)}
							</>
						)}
					</div>
				)}
			</div>
		</Card>
	);
}
