import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import {
	AlertTriangle,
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
	Button,
	Card,
	CardContent,
	CardHeader,
	CustomerHistoryAccordion,
	InternalNotesSection,
	PageHeader,
	Select,
	StatePanel,
} from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { BuyEnquiryRecord, BuyRequestStatus } from "../../types/buyEnquiry";
import styles from "./BuyRequestsPage.module.css";
import {
	BUY_REQUESTS_ENDPOINTS,
	updateBuyRequestStatus,
} from "./services/buyRequestsApi";
import {
	BUY_REQUEST_STATUS_OPTIONS,
	formatBuyRequestWhatsAppHref,
	formatCustomerComment,
	formatFinancePreference,
	formatIndianDate,
	formatInr,
	formatTelHref,
	getBuyRequestStatusVariant,
	getFinancePreferenceVariant,
	getVehicleAvailabilityVariant,
} from "./utils/formatters";

interface DetailFieldProps {
	label: string;
	value?: string | number | null;
	mono?: boolean;
}

function DetailField({ label, value, mono = false }: DetailFieldProps) {
	return (
		<div className={shared.detailField}>
			<dt className={shared.detailLabel}>{label}</dt>
			<dd className={mono ? shared.detailValueMono : shared.detailValue}>
				{value || "—"}
			</dd>
		</div>
	);
}

interface BuyRequestStatusFormProps {
	enquiry: BuyEnquiryRecord;
	canManage: boolean;
	onSaved: () => Promise<unknown> | void;
}

function BuyRequestStatusForm({
	enquiry,
	canManage,
	onSaved,
}: BuyRequestStatusFormProps) {
	const [nextStatus, setNextStatus] = useState<BuyRequestStatus>(
		enquiry.status || "Pending",
	);
	const [isSaving, setIsSaving] = useState(false);
	const [notice, setNotice] = useState<string | null>(null);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!canManage || isSaving) return;
		setIsSaving(true);
		setNotice(null);
		try {
			await updateBuyRequestStatus(enquiry.id, nextStatus);
			setNotice("Buy request status updated.");
			await onSaved();
		} catch (err: unknown) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to update buy request status.",
			);
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<form onSubmit={handleSubmit} className={shared.formStack}>
			<Select
				label="Enquiry Status"
				value={nextStatus}
				onChange={(e) => setNextStatus(e.target.value as BuyRequestStatus)}
				disabled={!canManage || isSaving}
				options={BUY_REQUEST_STATUS_OPTIONS.map((opt) => ({
					label: opt,
					value: opt,
				}))}
			/>
			<p className={styles.helperNote}>
				Updating this enquiry status does not automatically reserve or mark the
				linked vehicle as sold.
			</p>
			{notice && <p className={shared.noticeText}>{notice}</p>}
			<Button type="submit" disabled={!canManage || isSaving}>
				{isSaving ? "Saving…" : "Update Status"}
			</Button>
		</form>
	);
}

export function BuyRequestDetailPage() {
	const { id } = useParams<{ id: string }>();
	return <BuyRequestDetailContent key={id ?? "missing"} id={id} />;
}

function BuyRequestDetailContent({ id }: { id: string | undefined }) {
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("buyRequests.view");
	const hasManagePermission = usePermission("buyRequests.manage");
	const hasCustomerHistoryPerm = usePermission("customers.view_history");
	const hasVehicleReadPerm = usePermission("vehicles.read");

	const canView = Boolean(user && hasViewPermission);
	const canManage = Boolean(user && hasManagePermission);
	const canViewCustomers = Boolean(user && hasCustomerHistoryPerm);
	const canViewVehicles = Boolean(user && hasVehicleReadPerm);

	const { status, data, error, refetch } = useApiRequest<BuyEnquiryRecord>(
		id ? BUY_REQUESTS_ENDPOINTS.detail(id) : null,
		{ enabled: isBackendConnected && canView && Boolean(id) },
	);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Buy Request Details"
					actions={
						<Link to="/buy-requests" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Buy Requests</span>
						</Link>
					}
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have buyRequests.view permission."
				/>
			</div>
		);
	}

	const mobileRaw = data?.mobileNumber ?? data?.phone ?? "";
	const waHref = data ? formatBuyRequestWhatsAppHref(data) : null;
	const telHref = formatTelHref(mobileRaw);
	const reqStatus = data?.status || "Pending";
	const vehicleStatus = data?.vehicleAvailability || null;
	const formattedComment = formatCustomerComment(data?.customerComment);
	const financePref = formatFinancePreference(data?.financeRequired);

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title={data ? `Buy Request ${data.id}` : "Buy Request Details"}
				description="Review customer contact details, interested vehicle, and follow-up status."
				actions={
					<Link to="/buy-requests" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Buy Requests</span>
					</Link>
				}
			/>

			{status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading buy request…"
					description="Fetching enquiry details and customer context."
				/>
			) : status === "error" ? (
				<StatePanel
					tone="error"
					icon={<ServerOff size={20} />}
					title="Unable to load buy request"
					description={error?.message || "Buy request could not be loaded."}
					action={
						<Button type="button" variant="secondary" onClick={refetch}>
							Retry
						</Button>
					}
				/>
			) : data ? (
				<>
					{data.hasNameMismatch && (
						<div className={shared.warningBanner} role="alert">
							<AlertTriangle size={18} aria-hidden="true" />
							<div>
								<strong>Shared Mobile / Name Mismatch Warning:</strong> Multiple
								names have been recorded with this mobile number. Confirm
								identity manually before merging records.
							</div>
						</div>
					)}

					<div className={shared.detailGrid2}>
						<div className={shared.pageStack}>
							<Card>
								<CardHeader
									title="Enquiry Information"
									description={`Submitted ${formatIndianDate(data.submittedAt)}`}
									action={
										<Badge variant={getBuyRequestStatusVariant(reqStatus)}>
											{reqStatus}
										</Badge>
									}
								/>
								<CardContent>
									<dl className={shared.detailList}>
										<DetailField label="Request ID" value={data.id} mono />
										<DetailField label="Status" value={reqStatus} />
										<div className={shared.detailField}>
											<dt className={shared.detailLabel}>Finance Required</dt>
											<dd className={shared.detailValue}>
												{financePref ? (
													<Badge
														variant={getFinancePreferenceVariant(financePref)}
														title={
															financePref === "Yes"
																? "Customer is interested in finance."
																: "Customer is not interested in finance."
														}
													>
														{financePref}
													</Badge>
												) : (
													"—"
												)}
											</dd>
										</div>
										<DetailField
											label="Submitted Date"
											value={formatIndianDate(data.submittedAt)}
										/>
										<DetailField label="Source" value={data.source || "WEBSITE"} />
										<DetailField
											label="Consent Status"
											value={
												data.consentAccepted
													? `Accepted (${data.consentVersion ? `v${data.consentVersion}` : "Confirmed"})`
													: "Not confirmed"
											}
										/>
										{data.assignedStaffName && (
											<DetailField
												label="Assigned Staff"
												value={data.assignedStaffName}
											/>
										)}
									</dl>
								</CardContent>
							</Card>

							<Card>
								<CardHeader
									title="Customer Information"
									action={
										data.customerId && canViewCustomers ? (
											<Link
												to={`/customers/${encodeURIComponent(data.customerId)}`}
												className={shared.secondaryLinkBtnSm}
											>
												View Customer History
											</Link>
										) : null
									}
								/>
								<CardContent>
									<dl className={shared.detailList}>
										<DetailField
											label="Customer Name"
											value={data.customerName}
										/>
										<DetailField
											label="Mobile Number"
											value={mobileRaw}
											mono
										/>
										{data.customerId && (
											<DetailField
												label="Customer ID"
												value={data.customerId}
												mono
											/>
										)}
										<div className={`${shared.detailField} ${styles.detailFieldFull}`}>
											<dt className={shared.detailLabel}>Customer Comment</dt>
											<dd
												className={
													formattedComment
														? styles.customerCommentValue
														: styles.customerCommentEmpty
												}
											>
												{formattedComment ?? "No comment provided"}
											</dd>
										</div>
									</dl>

									<div className={shared.inlineActions}>
										{telHref && (
											<a href={telHref} className={shared.primaryLinkBtn}>
												<Phone size={16} aria-hidden="true" />
												<span>Contact Customer</span>
											</a>
										)}
										{waHref && (
											<a
												href={waHref}
												target="_blank"
												rel="noopener noreferrer"
												className={shared.secondaryLinkBtn}
											>
												<MessageCircle size={16} aria-hidden="true" />
												<span>WhatsApp Customer</span>
											</a>
										)}
									</div>
								</CardContent>
							</Card>

							<Card>
								<CardHeader
									title="Interested Vehicle"
									action={
										vehicleStatus ? (
											<Badge variant={getVehicleAvailabilityVariant(vehicleStatus)}>
												{vehicleStatus}
											</Badge>
										) : null
									}
								/>
								<CardContent>
									<div className={styles.vehicleHero}>
										{data.vehicleImageUrl && (
											<img
												src={data.vehicleImageUrl}
												alt={data.vehicleLabel || data.vehicleId}
												className={styles.vehicleHeroImg}
											/>
										)}
										<div>
											<p className={styles.vehicleHeroTitle}>
												{data.vehicleLabel || data.vehicleId || "—"}
											</p>
											<p className={styles.vehicleHeroMeta}>
												{[
													data.vehicleYear,
													data.vehicleVariant,
													data.vehicleId,
												]
													.filter(Boolean)
													.join(" · ")}
											</p>
											{data.vehicleId && canViewVehicles && (
												<Link
													to={`/vehicles/${encodeURIComponent(data.vehicleId)}`}
													className={shared.secondaryLinkBtnSm}
												>
													View Vehicle Details
												</Link>
											)}
										</div>
									</div>

									<dl className={shared.detailList}>
										<DetailField
											label="Canonical Vehicle ID"
											value={data.vehicleId}
											mono
										/>
										{typeof data.vehiclePriceSnapshot === "number" && (
											<DetailField
												label="Price Snapshot"
												value={formatInr(data.vehiclePriceSnapshot)}
											/>
										)}
										<DetailField
											label="Current Inventory Status"
											value={vehicleStatus || "Unavailable"}
										/>
									</dl>
								</CardContent>
							</Card>
						</div>

						<div className={shared.pageStack}>
							<Card>
								<CardHeader
									title="Enquiry Management"
									description="Track customer contact and purchase interest status."
								/>
								<CardContent>
									<BuyRequestStatusForm
										key={`${data.id}-${data.updatedAt || data.status || ""}`}
										enquiry={data}
										canManage={canManage}
										onSaved={refetch}
									/>
								</CardContent>
							</Card>

							<InternalNotesSection
								requestLabel={`${data.id} · ${data.customerName}`}
								notes={data.internalNotes || []}
								notesEndpoint={BUY_REQUESTS_ENDPOINTS.notes(data.id)}
								canManage={canManage}
								onUpdated={refetch}
							/>

							<CustomerHistoryAccordion
								key={`buy-hist-${data.id}`}
								history={data.insights?.combinedCustomerHistory}
								customerProfile={
									data.insights?.customerProfile?.customerId
										? {
												...data.insights.customerProfile,
												customerId: data.insights.customerProfile.customerId,
											}
										: null
								}
							/>
						</div>
					</div>
				</>
			) : null}
		</div>
	);
}
