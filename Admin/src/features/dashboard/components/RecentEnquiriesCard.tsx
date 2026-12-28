import { Link } from "react-router";
import { AlertCircle, ArrowRight, Clock, Eye, MessageSquare } from "lucide-react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import {
	formatIndianDate,
	getEnquiryStatusBadgeVariant,
} from "../../enquiries/utils/formatters";

export interface RecentEnquiryRow {
	id: string;
	customerName: string;
	contact: string;
	enquiryType: string;
	relatedVehicleName: string | null;
	relatedVehicleId: string | null;
	preferredTestDriveDate: string | null;
	preferredTestDriveTime: string | null;
	dateFormatted: string;
	status: string;
}

export interface RecentEnquiriesCardProps {
	items: RecentEnquiryRow[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

export function RecentEnquiriesCard({
	items,
	isBackendConnected,
	isLoading = false,
	error = null,
}: RecentEnquiriesCardProps) {
	return (
		<Card>
			<CardHeader
				title="Recent Enquiries"
				description="Latest customer questions and sales follow-ups."
				action={
					<Link to="/enquiries" className={shared.secondaryLinkBtnSm}>
						<span>View all</span>
						<ArrowRight size={14} aria-hidden="true" />
					</Link>
				}
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin920}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Customer Name</th>
							<th scope="col" className={shared.th}>Contact</th>
							<th scope="col" className={shared.th}>Enquiry Type</th>
							<th scope="col" className={shared.th}>Vehicle / Vehicle ID</th>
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
												<MessageSquare size={20} />
											)}
										</span>
										<p className={shared.emptyTitle}>
											{!isBackendConnected
												? "Backend integration pending"
												: isLoading
													? "Loading recent enquiries…"
													: error
														? "Unable to load recent enquiries"
														: "No customer enquiries yet"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Customer enquiries require an active backend API connection and are not simulated."
												: isLoading
													? "Fetching the latest customer enquiries from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "Incoming customer enquiries will appear here for follow-up."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							items.map((enquiry) => (
								<tr key={enquiry.id} className={shared.tableRow}>
									<td className={`${shared.td} ${shared.tdPrimary}`}>
										{enquiry.customerName}
									</td>
									<td className={`${shared.td} ${shared.tdMonoSecondary}`}>
										{enquiry.contact}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										<div className={shared.tdStack}>
											<span>{enquiry.enquiryType}</span>
											{enquiry.enquiryType === "Test Drive" &&
												(enquiry.preferredTestDriveDate ||
													enquiry.preferredTestDriveTime) && (
													<span className={shared.tdSub}>
														Preferred:{" "}
														{[
															enquiry.preferredTestDriveDate
																? formatIndianDate(
																		enquiry.preferredTestDriveDate,
																	)
																: null,
															enquiry.preferredTestDriveTime || null,
														]
															.filter(Boolean)
															.join(" · ")}
													</span>
												)}
										</div>
									</td>
									<td className={shared.td}>
										{enquiry.relatedVehicleName || enquiry.relatedVehicleId ? (
											<div className={shared.tdStack}>
												{enquiry.relatedVehicleName && (
													<span className={shared.tdPrimary}>
														{enquiry.relatedVehicleName}
													</span>
												)}
												{enquiry.relatedVehicleId && (
													<span className={shared.tdMonoSecondary}>
														{enquiry.relatedVehicleId}
													</span>
												)}
											</div>
										) : (
											<span className={shared.tdSecondary}>—</span>
										)}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{enquiry.dateFormatted}
									</td>
									<td className={shared.td}>
										<Badge
											variant={getEnquiryStatusBadgeVariant(enquiry.status)}
										>
											{enquiry.status}
										</Badge>
									</td>
									<td className={shared.tdRight}>
										<Link
											to={`/enquiries/${encodeURIComponent(enquiry.id)}`}
											aria-label={`View enquiry for ${enquiry.customerName}`}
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
