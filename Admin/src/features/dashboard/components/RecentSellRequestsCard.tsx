import { Link } from "react-router";
import {
	AlertCircle,
	ArrowRight,
	Clock,
	Eye,
	RefreshCw,
} from "lucide-react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import {
	getSellRequestStatusBadgeVariant,
	getSellRequestTypeBadgeVariant,
} from "../../sell-exchange/utils/formatters";

export interface RecentSellRequestRow {
	id: string;
	requestType: string;
	customerName: string;
	contact: string;
	vehicleTitle: string;
	vehicleMeta: string;
	expectedPriceFormatted: string;
	dateFormatted: string;
	status: string;
}

export interface RecentSellRequestsCardProps {
	items: RecentSellRequestRow[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

export function RecentSellRequestsCard({
	items,
	isBackendConnected,
	isLoading = false,
	error = null,
}: RecentSellRequestsCardProps) {
	return (
		<Card>
			<CardHeader
				title="Recent Sell Requests"
				description="Latest customer Sell and Exchange submissions."
				action={
					<Link to="/sell-requests" className={shared.secondaryLinkBtnSm}>
						<span>View all</span>
						<ArrowRight size={14} aria-hidden="true" />
					</Link>
				}
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin920}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Customer</th>
							<th scope="col" className={shared.th}>Type</th>
							<th scope="col" className={shared.th}>Vehicle</th>
							<th scope="col" className={shared.th}>Expected Price</th>
							<th scope="col" className={shared.th}>Received Date</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.thRight}>Actions</th>
						</tr>
					</thead>
					<tbody>
						{items.length === 0 ? (
							<tr>
								<td colSpan={7} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											{isLoading ? (
												<Clock size={20} />
											) : error ? (
												<AlertCircle size={20} />
											) : (
												<RefreshCw size={20} />
											)}
										</span>
										<p className={shared.emptyTitle}>
											{!isBackendConnected
												? "Sell Requests API not connected"
												: isLoading
													? "Loading recent sell requests…"
													: error
														? "Unable to load recent sell requests"
														: "No sell or exchange requests yet"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Customer Sell and Exchange submissions will appear here once the backend API is connected."
												: isLoading
													? "Fetching the latest customer submissions from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "New customer vehicle submissions will appear here for review."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							items.map((item) => (
								<tr key={item.id} className={shared.tableRow}>
									<td className={shared.td}>
										<div className={shared.tdPrimary}>{item.customerName}</div>
										{item.contact && item.contact !== "—" && (
											<div className={shared.tdMonoSecondary}>{item.contact}</div>
										)}
									</td>
									<td className={shared.td}>
										<Badge
											variant={getSellRequestTypeBadgeVariant(item.requestType)}
										>
											{item.requestType}
										</Badge>
									</td>
									<td className={shared.td}>
										<div className={shared.tdPrimary}>{item.vehicleTitle}</div>
										{item.vehicleMeta && (
											<div className={shared.tdSub}>{item.vehicleMeta}</div>
										)}
									</td>
									<td className={`${shared.td} ${shared.tdPrimary}`}>
										{item.expectedPriceFormatted}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{item.dateFormatted}
									</td>
									<td className={shared.td}>
										<Badge
											variant={getSellRequestStatusBadgeVariant(item.status)}
										>
											{item.status}
										</Badge>
									</td>
									<td className={shared.tdRight}>
										<Link
											to={`/sell-requests/${encodeURIComponent(item.id)}`}
											aria-label={`View sell request for ${item.customerName}`}
											className={shared.secondaryLinkBtnSm}
										>
											<Eye size={14} aria-hidden="true" />
											<span>View</span>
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
