import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { EnquiryFollowUpForm } from "./components/EnquiryFollowUpForm";
import {
	AlertCircle,
	ArrowLeft,
	Clock,
	Lock,
	MessageCircle,
	Phone,
	ServerOff,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	PageHeader,
	StatePanel,
} from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import {
	formatIndianDate,
	formatPhoneDisplay,
	formatTelHref,
	formatWhatsAppHref,
	getEnquiryStatusBadgeVariant,
	normalizeEnquiryRecord,
	type EnquiryActivityEntry,
} from "./utils/formatters";

interface DetailFieldProps {
	label: string;
	value: string;
	mono?: boolean;
}

function DetailField({ label, value, mono = false }: DetailFieldProps) {
	return (
		<div className={shared.detailField}>
			<dt className={shared.detailLabel}>{label}</dt>
			<dd className={mono ? shared.detailValueMono : shared.detailValue}>
				{value}
			</dd>
		</div>
	);
}

interface ActivityResponseShape {
	items?: EnquiryActivityEntry[];
}

export function EnquiryDetailPage() {
	const { id } = useParams<{ id: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("enquiries.view");
	const hasEnquiryPermission = usePermission("enquiries.manage");
	const canViewEnquiries = Boolean(user && hasViewPermission);
	const canUpdateFollowUp = Boolean(user && hasEnquiryPermission);

	const { status, data, error, refetch } = useApiRequest<unknown>(
		`/enquiries/${encodeURIComponent(id ?? "")}`,
		{ enabled: isBackendConnected && canViewEnquiries && Boolean(id) },
	);

	const activityRequest = useApiRequest<EnquiryActivityEntry[] | ActivityResponseShape>(
		`/enquiries/${encodeURIComponent(id ?? "")}/activity`,
		{ enabled: isBackendConnected && canViewEnquiries && Boolean(id) },
	);

	const enquiry = useMemo(
		() => (status === "success" ? normalizeEnquiryRecord(data) : null),
		[status, data],
	);

	const activityHistory = useMemo<EnquiryActivityEntry[]>(() => {
		if (enquiry?.activityHistory?.length) {
			return enquiry.activityHistory;
		}
		if (activityRequest.status === "success") {
			if (Array.isArray(activityRequest.data)) return activityRequest.data;
			if (
				activityRequest.data &&
				typeof activityRequest.data === "object" &&
				Array.isArray(activityRequest.data.items)
			) {
				return activityRequest.data.items;
			}
		}
		return [];
	}, [enquiry, activityRequest.status, activityRequest.data]);

	if (!canViewEnquiries) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Enquiry Details"
					description="Customer enquiry details and follow-up history."
					actions={
						<Link to="/enquiries" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Enquiries</span>
						</Link>
					}
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have enquiries.view permission. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	const telHref = enquiry ? formatTelHref(enquiry.contactNumber) : null;
	const waHref = enquiry ? formatWhatsAppHref(enquiry.contactNumber) : null;

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Enquiry Details"
				description="Customer enquiry details, vehicle interest, and follow-up history."
				actions={
					<Link to="/enquiries" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Enquiries</span>
					</Link>
				}
			/>

			{!isBackendConnected ? (
				<StatePanel
					icon={<ServerOff size={20} />}
					title="Cannot load enquiry record without backend"
					description="This enquiry cannot be fetched because no backend API or customer database is connected."
					action={
						<Link to="/enquiries" className={shared.primaryLinkBtn}>
							Return to Customer Enquiries
						</Link>
					}
				/>
			) : status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading enquiry record…"
					description={`Fetching enquiry ${id ?? ""} from the backend.`}
				/>
			) : status === "error" || !enquiry ? (
				<StatePanel
					tone="error"
					icon={<AlertCircle size={20} />}
					title="Enquiry record unavailable"
					description={
						error?.message ||
						`Enquiry ${id ?? "unknown"} could not be retrieved from the backend.`
					}
					action={
						<Link to="/enquiries" className={shared.primaryLinkBtn}>
							Return to Customer Enquiries
						</Link>
					}
				/>
			) : (
				<>
					<div className={shared.grid2}>
						<Card>
							<CardHeader
								title="Customer Information"
								action={
									<div className={shared.filterActions}>
										{telHref && (
											<a href={telHref} className={shared.secondaryLinkBtnSm}>
												<Phone size={14} aria-hidden="true" />
												<span>Call</span>
											</a>
										)}
										{waHref && (
											<a
												href={waHref}
												target="_blank"
												rel="noopener noreferrer"
												className={shared.secondaryLinkBtnSm}
											>
												<MessageCircle size={14} aria-hidden="true" />
												<span>WhatsApp</span>
											</a>
										)}
									</div>
								}
							/>
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField
										label="Customer name"
										value={enquiry.customerName}
									/>
									<DetailField
										label="Phone number"
										value={formatPhoneDisplay(enquiry.contactNumber)}
										mono
									/>
									<DetailField
										label="Email"
										value={enquiry.email ?? "Not supplied"}
									/>
									<DetailField
										label="Preferred contact method"
										value={enquiry.preferredContactMethod}
									/>
									<DetailField
										label="Customer notes"
										value={enquiry.notes ?? "None"}
									/>
								</dl>
							</CardContent>
						</Card>

						<Card>
							<CardHeader title="Enquiry Information" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField label="Enquiry type" value={enquiry.enquiryType} />
									<DetailField
										label="Related vehicle"
										value={
											enquiry.relatedVehicleName
												? `${enquiry.relatedVehicleName} (${enquiry.relatedVehicleId ?? "—"})`
												: enquiry.relatedVehicleId ?? "—"
										}
									/>
									<DetailField
										label="Received date"
										value={formatIndianDate(enquiry.receivedAt)}
									/>
									{(enquiry.enquiryType === "Test Drive" ||
										enquiry.preferredTestDriveDate ||
										enquiry.preferredTestDriveTime) && (
										<>
											<DetailField
												label="Preferred test drive date"
												value={
													enquiry.preferredTestDriveDate
														? formatIndianDate(enquiry.preferredTestDriveDate)
														: "Not supplied"
												}
											/>
											<DetailField
												label="Preferred test drive time"
												value={
													enquiry.preferredTestDriveTime || "Not supplied"
												}
											/>
										</>
									)}
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Current status</dt>
										<dd>
											<Badge
												variant={getEnquiryStatusBadgeVariant(enquiry.status)}
											>
												{enquiry.status}
											</Badge>
										</dd>
									</div>
								</dl>
							</CardContent>
						</Card>
					</div>

					<div className={shared.grid2}>
						<EnquiryFollowUpForm
							key={enquiry.id}
							enquiryId={enquiry.id}
							initialStatus={enquiry.status}
							initialPriority={enquiry.priority}
							initialNextFollowUpDate={enquiry.nextFollowUpDate}
							initialFollowUpNotes={enquiry.followUpNotes}
							isBackendConnected={isBackendConnected}
							canUpdateFollowUp={canUpdateFollowUp}
							onUpdated={() => {
								refetch();
								activityRequest.refetch();
							}}
						/>

						<Card>
							<CardHeader
								title="Activity Timeline"
								description="Chronological record of status changes and staff notes."
							/>
							<CardContent>
								{activityRequest.isLoading ? (
									<StatePanel
										icon={<Clock size={20} />}
										title="Loading activity timeline…"
										description="Fetching recorded enquiry events from the backend."
									/>
								) : activityRequest.error && activityHistory.length === 0 ? (
									<StatePanel
										tone="error"
										icon={<AlertCircle size={20} />}
										title="Activity history unavailable"
										description={
											activityRequest.error.message ||
											"Unable to load activity events from the backend."
										}
									/>
								) : activityHistory.length === 0 ? (
									<StatePanel
										icon={<Clock size={20} />}
										title="No activity history yet"
										description="Follow-up actions and status updates will appear here once recorded by the backend."
									/>
								) : (
									<ol className={shared.timelineList}>
										{activityHistory.map((entry, index) => (
											<li
												key={entry.id ?? index}
												className={shared.timelineItem}
											>
												<p className={shared.timelineTitle}>
													{entry.actionSummary ?? entry.action}
												</p>
												<p className={shared.timelineMeta}>
													{formatIndianDate(entry.timestamp)} ·{" "}
													{entry.actorName || "Admin"}
												</p>
												{entry.note && (
													<p className={shared.timelineNote}>{entry.note}</p>
												)}
											</li>
										))}
									</ol>
								)}
							</CardContent>
						</Card>
					</div>
				</>
			)}
		</div>
	);
}
