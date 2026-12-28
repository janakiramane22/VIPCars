import { Link } from "react-router";
import {
	AlertCircle,
	ArrowRight,
	Clock,
	Eye,
	Lock,
	MessageSquareQuote,
	Star,
} from "lucide-react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { getTestimonialStatusBadgeVariant } from "../../testimonials/utils/formatters";

export interface RecentTestimonialRow {
	id: string;
	customerName: string;
	content: string;
	rating?: number;
	status: string;
	createdDateFormatted: string;
}

export interface RecentTestimonialsCardProps {
	items: RecentTestimonialRow[];
	isBackendConnected: boolean;
	canView?: boolean;
	isLoading?: boolean;
	error?: Error | null;
}

function truncatePreview(text: string, maxLength = 90): string {
	const value = String(text ?? "").trim();
	if (!value) return "—";
	if (value.length <= maxLength) return value;
	return `${value.slice(0, maxLength - 1)}…`;
}

export function RecentTestimonialsCard({
	items,
	isBackendConnected,
	canView = true,
	isLoading = false,
	error = null,
}: RecentTestimonialsCardProps) {
	return (
		<Card>
			<CardHeader
				title="Recent Testimonials"
				description="Latest customer reviews and publication status."
				action={
					canView ? (
						<Link to="/testimonials" className={shared.secondaryLinkBtnSm}>
							<span>View all</span>
							<ArrowRight size={14} aria-hidden="true" />
						</Link>
					) : null
				}
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin820}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Customer</th>
							<th scope="col" className={shared.th}>Testimonial</th>
							<th scope="col" className={shared.th}>Rating</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.th}>Created Date</th>
							<th scope="col" className={shared.thRight}>Actions</th>
						</tr>
					</thead>
					<tbody>
						{!canView ? (
							<tr>
								<td colSpan={6} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											<Lock size={20} />
										</span>
										<p className={shared.emptyTitle}>Access restricted</p>
										<p className={shared.emptyDesc}>
											Your account does not have testimonials.view permission.
										</p>
									</div>
								</td>
							</tr>
						) : items.length === 0 ? (
							<tr>
								<td colSpan={6} className={shared.emptyCell}>
									<div className={shared.emptyBox}>
										<span aria-hidden="true" className={shared.emptyIcon}>
											{isLoading ? (
												<Clock size={20} />
											) : error ? (
												<AlertCircle size={20} />
											) : (
												<MessageSquareQuote size={20} />
											)}
										</span>
										<p className={shared.emptyTitle}>
											{!isBackendConnected
												? "Testimonials API not connected"
												: isLoading
													? "Loading recent testimonials…"
													: error
														? "Unable to load recent testimonials"
														: "No customer testimonials yet"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Customer testimonials will appear here once the testimonials API is connected."
												: isLoading
													? "Fetching recent testimonials from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "Approved and draft customer testimonials will appear here."}
										</p>
									</div>
								</td>
							</tr>
						) : (
							items.map((item) => (
								<tr key={item.id} className={shared.tableRow}>
									<td className={`${shared.td} ${shared.tdPrimary}`}>
										{item.customerName}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{truncatePreview(item.content)}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{item.rating !== undefined ? (
											<span
												style={{
													display: "inline-flex",
													alignItems: "center",
													gap: "4px",
												}}
											>
												<Star size={14} aria-hidden="true" />
												{item.rating}/5
											</span>
										) : (
											"—"
										)}
									</td>
									<td className={shared.td}>
										<Badge
											variant={getTestimonialStatusBadgeVariant(item.status)}
										>
											{item.status}
										</Badge>
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{item.createdDateFormatted}
									</td>
									<td className={shared.tdRight}>
										<Link
											to={`/testimonials/${encodeURIComponent(item.id)}`}
											aria-label={`View testimonial by ${item.customerName}`}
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
