import { Link } from "react-router";
import {
	AlertCircle,
	Clock,
	Eye,
	Globe,
	MessageSquareQuote,
	Pencil,
	PlusCircle,
	Star,
	Trash2,
	User,
} from "lucide-react";
import { Badge, Button, Card, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { formatIndianDate } from "../../enquiries/utils/formatters";
import styles from "../Testimonials.module.css";
import {
	getTestimonialStatusBadgeVariant,
	type NormalizedTestimonial,
} from "../utils/formatters";

export interface TestimonialsTableProps {
	records: NormalizedTestimonial[];
	isBackendConnected: boolean;
	isLoading?: boolean;
	error?: Error | null;
	canCreate: boolean;
	canEdit: boolean;
	canPublish: boolean;
	canDelete: boolean;
	onPublishToggle?: (record: NormalizedTestimonial) => void;
	onDeleteRequest?: (record: NormalizedTestimonial) => void;
}

export function TestimonialsTable({
	records,
	isBackendConnected,
	isLoading = false,
	error = null,
	canCreate,
	canEdit,
	canPublish,
	canDelete,
	onPublishToggle,
	onDeleteRequest,
}: TestimonialsTableProps) {
	return (
		<Card>
			<CardHeader
				title="Customer Testimonials"
				description="Only testimonials marked Published by an authorised Manager are eligible for the public website."
			/>

			<div className={shared.tableWrap}>
				<table className={`${shared.table} ${shared.tableMin980}`}>
					<thead>
						<tr className={shared.tableHeadRow}>
							<th scope="col" className={shared.th}>Customer Photo</th>
							<th scope="col" className={shared.th}>Customer Name</th>
							<th scope="col" className={shared.th}>Testimonial Preview</th>
							<th scope="col" className={shared.th}>Rating</th>
							<th scope="col" className={shared.th}>Status</th>
							<th scope="col" className={shared.th}>Created Date</th>
							<th scope="col" className={shared.th}>Last Updated</th>
							<th scope="col" className={shared.thRight}>Actions</th>
						</tr>
					</thead>

					<tbody>
						{records.length === 0 ? (
							<tr>
								<td colSpan={8} className={shared.emptyCell}>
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
												? "No testimonials connected"
												: isLoading
													? "Loading testimonials…"
													: error
														? "Unable to load testimonials"
														: "No matching testimonials found"}
										</p>
										<p className={shared.emptyDesc}>
											{!isBackendConnected
												? "Customer testimonials will appear here once the testimonials API and database are connected."
												: isLoading
													? "Fetching customer testimonials from the backend."
													: error
														? error.message || "An unexpected error occurred."
														: "Adjust your filters or add a genuine customer testimonial."}
										</p>
										{canCreate && !isLoading && !error && (
											<Link
												to="/testimonials/new"
												className={shared.primaryLinkBtnSm}
											>
												<PlusCircle size={16} aria-hidden="true" />
												<span>Add Testimonial</span>
											</Link>
										)}
									</div>
								</td>
							</tr>
						) : (
							records.map((item) => (
								<tr key={item.id} className={shared.tableRow}>
									<td className={shared.td}>
										{item.photoUrl ? (
											<img
												src={item.photoUrl}
												alt={item.customerName}
												className={styles.avatar}
											/>
										) : (
											<span
												aria-label="No customer photo"
												className={styles.avatarFallback}
											>
												<User size={16} aria-hidden="true" />
											</span>
										)}
									</td>
									<td className={`${shared.td} ${shared.tdPrimary}`}>
										{item.customerName}
									</td>
									<td className={`${shared.td} ${styles.previewCell}`}>
										<p className={styles.previewText}>{item.content}</p>
									</td>
									<td className={shared.td}>
										{item.rating !== undefined ? (
											<span className={styles.ratingBadge}>
												<Star
													size={14}
													className={styles.starFilled}
													aria-hidden="true"
												/>
												{item.rating}/5
											</span>
										) : (
											<span className={shared.tdSub}>Not provided</span>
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
										{item.createdAt ? formatIndianDate(item.createdAt) : "—"}
									</td>
									<td className={`${shared.td} ${shared.tdSecondary}`}>
										{item.updatedAt ? formatIndianDate(item.updatedAt) : "—"}
									</td>
									<td className={shared.td}>
										<div className={shared.tdActions}>
											<Link
												to={`/testimonials/${encodeURIComponent(item.id)}`}
												aria-label={`View testimonial by ${item.customerName}`}
												className={shared.secondaryLinkBtnSm}
											>
												<Eye size={14} aria-hidden="true" />
												<span>View</span>
											</Link>
											{canEdit && (
												<Link
													to={`/testimonials/${encodeURIComponent(item.id)}/edit`}
													aria-label={`Edit testimonial by ${item.customerName}`}
													className={shared.secondaryLinkBtnSm}
												>
													<Pencil size={14} aria-hidden="true" />
													<span>Edit</span>
												</Link>
											)}
											<Button
												size="sm"
												variant="ghost"
												disabled={!canPublish}
												onClick={() => onPublishToggle?.(item)}
												title={
													canPublish
														? item.status === "Published"
															? "Unpublish testimonial"
															: "Publish testimonial"
														: "Publishing requires Manager approval (testimonials.publish)"
												}
											>
												<Globe size={14} aria-hidden="true" />
											</Button>
											<Button
												size="sm"
												variant="ghost"
												disabled={!canDelete}
												onClick={() => onDeleteRequest?.(item)}
												aria-label={`Delete testimonial by ${item.customerName}`}
												title={
													canDelete
														? "Delete testimonial"
														: "Deletion requires testimonials.delete permission"
												}
												className={canDelete ? shared.dangerTextBtn : ""}
											>
												<Trash2 size={16} aria-hidden="true" />
											</Button>
										</div>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<div className={shared.tableFooter}>
				<span>Page 1 of 1</span>
				<span>{records.length} records displayed</span>
			</div>
		</Card>
	);
}
