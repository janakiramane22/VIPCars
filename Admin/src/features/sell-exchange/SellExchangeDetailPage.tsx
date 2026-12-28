import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
	ArrowLeft,
	Ban,
	CheckCircle2,
	Clock,
	Image as ImageIcon,
	Info,
	Lock,
	MessageCircle,
	Phone,
	PlusCircle,
	ServerOff,
	Trash2,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	ConfirmDialog,
	CustomerHistoryAccordion,
	InternalNotesSection,
	PageHeader,
	StatePanel,
	Textarea,
} from "../../components/ui";
import type { CustomerProfileInsight } from "../../components/ui/CustomerHistoryAccordion";
import { apiClient } from "../../services/apiClient";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../enquiries/utils/formatters";
import { formatInr } from "../vehicles/utils/formatters";
import { SellExchangeReviewForm } from "./components/SellExchangeReviewForm";
import { validateRejectionReason } from "./schema";
import styles from "./SellRequests.module.css";
import {
	formatKilometres,
	formatTelHref,
	formatWhatsAppHref,
	getSellRequestStatusBadgeVariant,
	isSellRequestEligibleForConversion,
	normalizeSellRequestRecord,
} from "./utils/formatters";

interface SellDetailInsights {
	duplicateWarning?: {
		isPossibleDuplicate?: boolean;
		earlierRequestId: string;
		earlierSubmittedAt?: string;
	};
	combinedCustomerHistory?: unknown;
	customerProfile?: CustomerProfileInsight | null;
	vehicleInsights?: {
		label?: string;
		matchKind?: string;
		registrationNumber?: string;
		relatedRequests?: Array<{
			id: string;
			sellerName: string;
			status: string;
			phone?: string;
			submittedAt?: string;
			isArchived?: boolean;
		}>;
	};
}

function formatConsentType(value: string | null | undefined): string {
	if (value === "sell_request") return "Sell Request (sell_request)";
	if (value === "exchange_request") return "Exchange Request (exchange_request)";
	return value || "Not recorded";
}

function DetailField({
	label,
	value,
	mono = false,
}: {
	label: string;
	value: React.ReactNode;
	mono?: boolean;
}) {
	return (
		<div className={shared.detailField}>
			<dt className={shared.detailLabel}>{label}</dt>
			<dd className={mono ? shared.detailValueMono : shared.detailValue}>
				{value}
			</dd>
		</div>
	);
}

export function SellExchangeDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("exchange.view");
	const hasManagePermission = usePermission("exchange.manage");
	const hasValuationPermission = usePermission("exchange.valuation");
	const hasDeletePermission = usePermission("exchange.delete");
	const hasVehicleCreatePermission = usePermission("vehicles.create");

	const isManager = user?.role === "manager";
	const canViewRequests = Boolean(user && hasViewPermission);
	const canUpdateRequest = Boolean(user && (isManager || hasManagePermission));
	const canManageValuation = user
		? isManager || hasValuationPermission || hasManagePermission
		: true;
	const canDeleteRequest = user ? isManager || hasDeletePermission : false;
	const canAddVehicle = user
		? isManager || hasVehicleCreatePermission
		: true;

	const [rejectOpen, setRejectOpen] = useState(false);
	const [rejectionReason, setRejectionReason] = useState("");
	const [brokenPhotoIds, setBrokenPhotoIds] = useState<Set<string>>(() => new Set());
	const [rejectionError, setRejectionError] = useState<string | null>(null);
	const [requestInfoOpen, setRequestInfoOpen] = useState(false);
	const [requestInfoMessage, setRequestInfoMessage] = useState("");
	const [requestInfoError, setRequestInfoError] = useState<string | null>(null);
	const [verifyOpen, setVerifyOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [actionNotice, setActionNotice] = useState<string | null>(null);
	const [isSubmittingAction, setIsSubmittingAction] = useState(false);

	const { status, data, error, refetch } = useApiRequest(
		`/sell-requests/${encodeURIComponent(id ?? "")}`,
		{ enabled: isBackendConnected && canViewRequests && Boolean(id) },
	);

	const record =
		status === "success" ? normalizeSellRequestRecord(data) : null;
	const insights = (record?.insights ?? null) as SellDetailInsights | null;

	if (!canViewRequests) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Sell Request Details"
					description="Customer vehicle submission, photos, review, and vehicle onboarding."
					actions={
						<Link to="/sell-requests" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Submission Queue</span>
						</Link>
					}
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have permission to view Sell Requests. Contact the dealership Manager for access."
				/>
			</div>
		);
	}

	const telHref = record ? formatTelHref(record.customer.phone) : null;
	const waHref = record
		? formatWhatsAppHref(
				record.customer.whatsappNumber || record.customer.phone,
			)
		: null;
	const isVehicleAlreadyAdded = record
		? Boolean(record.linkedVehicleId) ||
			record.status === "Converted to Inventory"
		: false;
	const canProceedAddVehicle =
		canAddVehicle && isSellRequestEligibleForConversion(record);
	const canVerifyRequest =
		Boolean(record) &&
		canUpdateRequest &&
		(record?.status === "Pending" ||
			record?.status === "Under Review" ||
			record?.status === "Enquiry");

	const handleConfirmVerify = async () => {
		if (!id || !canVerifyRequest) return;
		if (!isBackendConnected) {
			setActionNotice(
				`Verification for ${id} requires a connected backend API.`,
			);
			setVerifyOpen(false);
			return;
		}

		setIsSubmittingAction(true);
		try {
			await apiClient.patch(`/sell-requests/${encodeURIComponent(id)}`, {
				status: "Verified",
			});
			setVerifyOpen(false);
			setActionNotice(`Request ${id} verified and eligible for inventory conversion.`);
			await refetch();
		} catch (err: unknown) {
			setActionNotice(
				err instanceof Error
					? err.message
					: "Unable to verify request. Please try again.",
			);
			setVerifyOpen(false);
		} finally {
			setIsSubmittingAction(false);
		}
	};

	const handleConfirmRequestInfo = async () => {
		const trimmed = requestInfoMessage.trim();
		if (!trimmed) {
			setRequestInfoError("Please enter the additional information needed.");
			return;
		}
		if (trimmed.length > 1000) {
			setRequestInfoError("Message cannot exceed 1000 characters.");
			return;
		}
		if (!id) return;

		if (!isBackendConnected) {
			setActionNotice(
				`Additional information request validated for ${id}. Backend persistence is not connected.`,
			);
			setRequestInfoOpen(false);
			setRequestInfoMessage("");
			setRequestInfoError(null);
			return;
		}

		setIsSubmittingAction(true);
		try {
			await apiClient.patch(`/sell-requests/${encodeURIComponent(id)}`, {
				status: "Enquiry",
				followUpNotes: trimmed,
			});
			setRequestInfoOpen(false);
			setRequestInfoMessage("");
			setRequestInfoError(null);
			setActionNotice(
				`Sell request ${id} moved to Enquiry with additional information requested.`,
			);
			await refetch();
		} catch (err: unknown) {
			setActionNotice(
				err instanceof Error
					? err.message
					: "Unable to save additional information request. Please try again.",
			);
		} finally {
			setIsSubmittingAction(false);
		}
	};

	const handleConfirmReject = async () => {
		const reasonError = validateRejectionReason(rejectionReason);
		if (reasonError) {
			setRejectionError(reasonError);
			return;
		}
		if (!id) return;

		if (!isBackendConnected) {
			setActionNotice(
				`Rejection validated for ${id}. Backend persistence is not connected.`,
			);
			setRejectOpen(false);
			return;
		}

		setIsSubmittingAction(true);
		try {
			await apiClient.patch(`/sell-requests/${encodeURIComponent(id)}`, {
				status: "Rejected",
				rejectionReason: rejectionReason.trim(),
			});
			setRejectOpen(false);
			setRejectionReason("");
			setRejectionError(null);
			setActionNotice(`Sell request ${id} marked as Rejected.`);
			await refetch();
		} catch (err: unknown) {
			setActionNotice(
				err instanceof Error
					? err.message
					: "Unable to reject request. Please try again.",
			);
		} finally {
			setIsSubmittingAction(false);
		}
	};

	const handleConfirmDelete = async () => {
		if (!id) return;
		if (!isBackendConnected) {
			setActionNotice(
				`Delete action for ${id} requires backend API and RBAC enforcement.`,
			);
			setDeleteOpen(false);
			return;
		}

		setIsSubmittingAction(true);
		try {
			await apiClient.delete(`/sell-requests/${encodeURIComponent(id)}`);
			navigate("/sell-requests");
		} catch (err: unknown) {
			setActionNotice(
				err instanceof Error
					? err.message
					: "Unable to delete request. Please try again.",
			);
			setDeleteOpen(false);
		} finally {
			setIsSubmittingAction(false);
		}
	};

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Sell Request Details"
				description={
					id
						? `Reviewing submission ${id}`
						: "Customer vehicle submission, photos, and follow-up details."
				}
				actions={
					<div className={styles.headerActions}>
						<Link to="/sell-requests" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Queue</span>
						</Link>
						{canVerifyRequest && (
							<Button
								type="button"
								variant="primary"
								size="sm"
								leftIcon={<CheckCircle2 size={16} aria-hidden="true" />}
								onClick={() => setVerifyOpen(true)}
							>
								Verify Request
							</Button>
						)}
						{canProceedAddVehicle && record && (
							<Link
								to={`/vehicles/new?sellRequestId=${encodeURIComponent(record.id)}`}
								className={shared.primaryLinkBtn}
							>
								<PlusCircle size={16} aria-hidden="true" />
								<span>Add to Vehicle Inventory</span>
							</Link>
						)}
						{record &&
							canUpdateRequest &&
							record.status !== "Rejected" &&
							!isVehicleAlreadyAdded && (
								<>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										leftIcon={<Info size={16} aria-hidden="true" />}
										onClick={() => {
											setRequestInfoOpen(true);
											setRequestInfoMessage("");
											setRequestInfoError(null);
										}}
									>
										Request Info
									</Button>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										leftIcon={<Ban size={16} aria-hidden="true" />}
										onClick={() => {
											setRejectOpen(true);
											setRejectionReason("");
											setRejectionError(null);
										}}
									>
										Reject
									</Button>
								</>
							)}
						{record && canDeleteRequest && (
							<Button
								type="button"
								variant="danger"
								size="sm"
								leftIcon={<Trash2 size={16} aria-hidden="true" />}
								onClick={() => setDeleteOpen(true)}
							>
								Delete
							</Button>
						)}
					</div>
				}
			/>

			{actionNotice && (
				<div role="status" className={shared.noticeBannerSurface}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>{actionNotice}</p>
				</div>
			)}

			{!isBackendConnected ? (
				<StatePanel
					icon={<ServerOff size={20} />}
					title="Cannot load submission without backend"
					description={`Sell Request (${id ?? "unknown"}) cannot be fetched because no backend API or database is connected.`}
					action={
						<Link to="/sell-requests" className={shared.primaryLinkBtn}>
							Return to Submission Queue
						</Link>
					}
				/>
			) : status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading sell request…"
					description={`Fetching submission ${id ?? ""} from the backend.`}
				/>
			) : status === "error" || !record ? (
				<StatePanel
					tone="error"
					icon={<ServerOff size={20} />}
					title="Sell request unavailable"
					description={
						error?.message ||
						`Submission ${id ?? "unknown"} could not be found.`
					}
					action={
						<Link to="/sell-requests" className={shared.primaryLinkBtn}>
							Return to Submission Queue
						</Link>
					}
				/>
			) : (
				<>
					{insights?.duplicateWarning?.isPossibleDuplicate && (
						<div className={shared.warningBanner} role="alert">
							<Ban size={18} aria-hidden="true" />
							<div>
								<strong>Possible Duplicate Submission:</strong> Same seller mobile and
								vehicle details submitted within 24 hours. Earlier request:{" "}
								<Link
									to={`/sell-requests/${encodeURIComponent(
										insights.duplicateWarning.earlierRequestId,
									)}`}
								>
									<strong>
										{insights.duplicateWarning.earlierRequestId}
									</strong>
								</Link>{" "}
								({formatIndianDate(insights.duplicateWarning.earlierSubmittedAt)}).
							</div>
						</div>
					)}

					<div className={shared.grid2}>
						<Card>
							<CardHeader
								title="Customer Information"
								action={
									<div className={styles.headerActions}>
										{telHref && (
											<a href={telHref} className={styles.iconActionLink}>
												<Phone size={14} aria-hidden="true" />
												<span>Call Customer</span>
											</a>
										)}
										{waHref && (
											<a
												href={waHref}
												target="_blank"
												rel="noopener noreferrer"
												className={styles.iconActionLink}
											>
												<MessageCircle size={14} aria-hidden="true" />
												<span>WhatsApp Customer</span>
											</a>
										)}
									</div>
								}
							/>
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField
										label="Customer name"
										value={record.customer.name || "Not supplied"}
									/>
									<DetailField
										label="Mobile number"
										value={
											record.customer.phone
												? formatPhoneDisplay(record.customer.phone)
												: "Not supplied"
										}
										mono
									/>
									<DetailField
										label="WhatsApp number"
										value={
											record.customer.whatsappNumber
												? formatPhoneDisplay(record.customer.whatsappNumber)
												: "Not supplied"
										}
										mono={Boolean(record.customer.whatsappNumber)}
									/>
									<DetailField
										label="Email"
										value={record.customer.email || "Not supplied"}
									/>
									<DetailField
										label="Preferred contact method"
										value={record.customer.contactMethod}
									/>
									<DetailField
										label="City"
										value={record.customer.city || "Not supplied"}
									/>
									<DetailField
										label="Customer notes"
										value={record.customer.notes || "None"}
									/>
								</dl>
							</CardContent>
						</Card>

						<Card>
							<CardHeader title="Request Information" />
							<CardContent>
								<dl className={shared.detailGrid2}>
									<DetailField label="Request ID" value={record.id} mono />
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Current status</dt>
										<dd>
											<Badge
												variant={getSellRequestStatusBadgeVariant(
													record.status,
												)}
											>
												{record.status}
											</Badge>
										</dd>
									</div>
									<DetailField
										label="Submission date"
										value={
											record.submittedAt
												? formatIndianDate(record.submittedAt)
												: "Not available"
										}
									/>
									<DetailField
										label="Verified at"
										value={
											record.verifiedAt
												? formatIndianDate(record.verifiedAt)
												: "Not verified"
										}
									/>
									<DetailField
										label="Linked inventory vehicle"
										value={
											record.linkedVehicleId ? (
												<Link
													to={`/vehicles/${encodeURIComponent(record.linkedVehicleId)}/edit`}
												>
													{record.linkedVehicleId}
												</Link>
											) : (
												"Not added to inventory"
											)
										}
										mono={Boolean(record.linkedVehicleId)}
									/>
									{record.rejectionReason && (
										<DetailField
											label="Rejection reason"
											value={record.rejectionReason}
										/>
									)}
								</dl>
							</CardContent>
						</Card>
					</div>

					<Card>
						<CardHeader title="Customer Vehicle Information" />
						<CardContent>
							<dl className={shared.detailGrid4}>
								<DetailField
									label="Category"
									value={record.vehicle.category || "Not supplied"}
								/>
								<DetailField
									label="Make / Brand"
									value={record.vehicle.brand || "Not supplied"}
								/>
								<DetailField
									label="Model"
									value={record.vehicle.model || "Not supplied"}
								/>
								<DetailField
									label="Variant"
									value={record.vehicle.variant || "Not supplied"}
								/>
								<DetailField
									label="Year"
									value={record.vehicle.year || "Not supplied"}
								/>
								<DetailField
									label="Kilometres driven"
									value={formatKilometres(record.vehicle.km)}
								/>
								<DetailField
									label="Fuel type"
									value={record.vehicle.fuel || "Not supplied"}
								/>
								<DetailField
									label="Transmission"
									value={record.vehicle.transmission || "Not supplied"}
								/>
								<DetailField
									label="Condition"
									value={record.vehicle.condition || "Not supplied"}
								/>
								<DetailField
									label="Expected price"
									value={record.vehicle.expectedPrice || "Not supplied"}
								/>
								<DetailField
									label="Registration number"
									value={record.vehicle.registrationNumber || "Not supplied"}
									mono={Boolean(record.vehicle.registrationNumber)}
								/>
								<DetailField
									label="Photo count"
									value={String(record.vehicle.photoCount ?? 0)}
								/>
							</dl>
						</CardContent>
					</Card>

					<Card>
						<CardHeader
							title="Vehicle Condition Disclosure"
							description="Original customer-submitted disclosure of damage, scratches, repairs, or condition notes. Preserved separately from dealership inventory descriptions."
						/>
						<CardContent>
							<p className={shared.detailValue}>
								{record.vehicle.conditionDisclosure || "Not provided"}
							</p>
						</CardContent>
					</Card>

					<Card>
						<CardHeader
							title="Customer Consent"
							description="Read-only record of customer consent captured at submission. Legacy or missing records are never automatically confirmed."
						/>
						<CardContent>
							<dl className={shared.detailGrid3}>
								<DetailField
									label="Consent Status"
									value={record.consent?.status || "LEGACY / NOT RECORDED"}
								/>
								<DetailField
									label="Consent Type"
									value={formatConsentType(record.consent?.consentType)}
								/>
								<DetailField
									label="Consent Version"
									value={record.consent?.consentVersion || "Not recorded"}
									mono={Boolean(record.consent?.consentVersion)}
								/>
								<DetailField
									label="Accepted Date and Time"
									value={
										record.consent?.acceptedAt
											? formatIndianDate(record.consent.acceptedAt)
											: "Not recorded"
									}
								/>
								<DetailField
									label="Exact Consent Text"
									value={record.consent?.consentText || "Not recorded"}
								/>
							</dl>
						</CardContent>
					</Card>

					<Card>
						<CardHeader
							title="Uploaded Vehicle Photographs"
							description="Photographs submitted by the customer via the public Sell Your Car form."
							action={
								<Badge
									variant={
										record.photoUploadStatus === "uploaded"
											? "success"
											: record.photoUploadStatus === "failed" ||
												  record.photoUploadStatus === "partial"
												? "accent"
												: "neutral"
									}
								>
									{record.photoUploadStatus === "uploaded"
										? "Upload completed"
										: record.photoUploadStatus === "partial"
											? "Partial upload"
											: record.photoUploadStatus === "failed"
												? "Upload failed"
												: record.photoUploadStatus === "pending"
													? "Upload pending"
													: record.photoUploadStatus === "cleared"
														? "Cleared after rejection"
														: "No photographs submitted"}
								</Badge>
							}
						/>
						<CardContent>
							{record.photos.length === 0 ? (
								<div className={shared.emptyInlineBox}>
									<ImageIcon
										size={18}
										className={shared.emptyInlineIcon}
										aria-hidden="true"
									/>
									<p className={shared.emptyInlineTitle}>
										{record.photoUploadStatus === "cleared"
											? "Photographs cleared after rejection"
											: record.photoUploadStatus === "failed"
												? "Photograph upload failed"
												: record.photoUploadStatus === "pending"
													? "Photograph upload pending"
													: "No uploaded photographs available"}
									</p>
									<p className={shared.emptyInlineDesc}>
										{record.photoUploadStatus === "cleared"
											? "Uploaded photographs were permanently removed when this Sell Request was rejected."
											: record.photoUploadStatus === "failed"
												? "The customer submitted this Sell Request, but photo upload did not complete. Request photos via WhatsApp if needed."
												: record.photoUploadStatus === "pending" &&
													  record.vehicle.photoCount > 0
													? `${record.vehicle.photoCount} photo(s) indicated; upload is still pending.`
													: "No vehicle photos were attached to this submission."}
									</p>
								</div>
							) : (
								<div className={styles.photoGrid}>
									{record.photos.map((photo, index) => {
										const photoKey = photo.id ?? photo.url ?? String(index);
										const isBroken = brokenPhotoIds.has(photoKey);
										return (
											<figure key={photoKey} className={styles.photoCard}>
												{isBroken ? (
													<div className={shared.emptyInlineBox}>
														<ImageIcon
															size={18}
															className={shared.emptyInlineIcon}
															aria-hidden="true"
														/>
														<p className={shared.emptyInlineDesc}>
															Photograph unavailable or removed.
														</p>
													</div>
												) : (
													<a
														href={photo.url}
														target="_blank"
														rel="noopener noreferrer"
														title="Open full-size photograph"
													>
														<img
															src={photo.url}
															alt={photo.name || `Customer vehicle photo ${index + 1}`}
															className={styles.photoImg}
															onError={() =>
																setBrokenPhotoIds((prev) => {
																	const next = new Set(prev);
																	next.add(photoKey);
																	return next;
																})
															}
														/>
													</a>
												)}
												<figcaption className={styles.photoCaption}>
													{photo.name || `Photo ${index + 1}`}
												</figcaption>
											</figure>
										);
									})}
								</div>
							)}
						</CardContent>
					</Card>

					<Card>
						<CardHeader title="Valuation Summary" />
						<CardContent>
							<dl className={shared.detailGrid3}>
								<DetailField
									label="Inspection status"
									value={record.inspectionStatus}
								/>
								<DetailField
									label="Estimated value"
									value={
										record.estimatedValueInr
											? formatInr(Number(record.estimatedValueInr))
											: "Pending verification"
									}
								/>
								<DetailField
									label="Final offer"
									value={
										record.finalOfferInr
											? formatInr(Number(record.finalOfferInr))
											: "Pending approval"
									}
								/>
							</dl>
						</CardContent>
					</Card>

					<InternalNotesSection
						requestLabel={`${record.id} · ${record.customer.name || "Customer"}`}
						notes={record.internalNotesList}
						notesEndpoint={`/sell-requests/${encodeURIComponent(record.id)}/notes`}
						canManage={canUpdateRequest}
						onUpdated={() => refetch()}
					/>

					<SellExchangeReviewForm
						key={`${record.id}-${record.status}-${record.verifiedAt ?? ""}`}
						requestId={record.id}
						initialStatus={record.status}
						initialInspectionStatus={record.inspectionStatus}
						initialEstimatedValueInr={record.estimatedValueInr || undefined}
						initialFinalOfferInr={record.finalOfferInr || undefined}
						initialValuationNotes={record.valuationNotes}
						initialNextFollowUpDate={record.nextFollowUpDate}
						initialFollowUpNotes={record.followUpNotes}
						initialRejectionReason={record.rejectionReason}
						isBackendConnected={isBackendConnected}
						canUpdateRequest={canUpdateRequest}
						canManageValuation={canManageValuation}
						onUpdated={() => refetch()}
					/>

					<Card>
						<CardHeader
							title="Update History"
							description="Chronological audit trail of status changes, notes, and vehicle creation links."
						/>
						<CardContent>
							{record.updateHistory.length === 0 ? (
								<div className={shared.emptyInlineBox}>
									<Clock
										size={18}
										className={shared.emptyInlineIcon}
										aria-hidden="true"
									/>
									<p className={shared.emptyInlineTitle}>
										No update history yet
									</p>
									<p className={shared.emptyInlineDesc}>
										Status transitions and notes will appear here once recorded
										by the backend.
									</p>
								</div>
							) : (
								<ul className={styles.historyList}>
									{record.updateHistory.map((entry, idx) => (
										<li key={entry.id ?? idx} className={styles.historyItem}>
											<div className={styles.historyMeta}>
												<span className={styles.historyAction}>
													{entry.action}
												</span>
												<span>
													{entry.actorName || "Admin"}{" "}
													{entry.timestamp
														? `· ${formatIndianDate(entry.timestamp)}`
														: ""}
												</span>
											</div>
											{entry.note && (
												<p className={styles.historyNote}>{entry.note}</p>
											)}
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>

					<CustomerHistoryAccordion
						key={`sell-hist-${record.id}`}
						history={insights?.combinedCustomerHistory}
						customerProfile={insights?.customerProfile ?? null}
					/>

					<Card>
						<CardHeader
							title={
								insights?.vehicleInsights?.label ||
								"Vehicle Request History"
							}
							description={
								insights?.vehicleInsights?.matchKind ===
								"confirmed_registration"
									? `Confirmed same vehicle by registration (${insights.vehicleInsights.registrationNumber ?? ""}).`
									: insights?.vehicleInsights?.matchKind === "similar_model"
										? "Informational group by brand, model, and year (registration unavailable)."
										: "No vehicle identifier available for grouping."
							}
						/>
						<CardContent>
							{!insights?.vehicleInsights?.relatedRequests?.length ? (
								<p className={shared.emptyDesc}>No other requests for this vehicle.</p>
							) : (
								<ul className={styles.historyList}>
									{insights.vehicleInsights.relatedRequests.map((rel) => (
										<li key={rel.id} className={styles.historyItem}>
											<div className={styles.historyMeta}>
												<span className={styles.historyAction}>
													{rel.isArchived ? (
														rel.id
													) : (
														<Link to={`/sell-requests/${encodeURIComponent(rel.id)}`}>
															{rel.id}
														</Link>
													)}{" "}
													· {rel.sellerName} ({rel.status})
													{rel.isArchived ? " (Archived)" : ""}
												</span>
												<span>{formatIndianDate(rel.submittedAt)}</span>
											</div>
											<p className={styles.historyNote}>
												{formatPhoneDisplay(rel.phone)}
											</p>
										</li>
									))}
								</ul>
							)}
						</CardContent>
					</Card>

					<ConfirmDialog
						open={verifyOpen}
						title="Verify request"
						description={`Mark ${record.requestType} request ${record.id} (${record.customer.name || "customer"}) as Verified? Once verified, it becomes eligible for Add to Vehicle Inventory.`}
						confirmLabel={isSubmittingAction ? "Verifying…" : "Confirm Verification"}
						onCancel={() => setVerifyOpen(false)}
						onConfirm={handleConfirmVerify}
					/>

					<ConfirmDialog
						open={requestInfoOpen}
						title="Request additional information"
						description={`Record the information needed from ${record.customer.name || "the customer"} for submission ${record.id}. This updates the request status to Enquiry.`}
						confirmLabel={
							isSubmittingAction ? "Saving…" : "Send Request Update"
						}
						onCancel={() => {
							setRequestInfoOpen(false);
							setRequestInfoMessage("");
							setRequestInfoError(null);
						}}
						onConfirm={handleConfirmRequestInfo}
					>
						<div className={styles.rejectionModalField}>
							<Textarea
								label="Information requested"
								required
								rows={3}
								maxLength={1000}
								placeholder="Specify missing photos, RC details, or condition clarifications needed..."
								value={requestInfoMessage}
								onChange={(e) => {
									setRequestInfoMessage(e.target.value);
									if (requestInfoError) setRequestInfoError(null);
								}}
								error={requestInfoError ?? undefined}
							/>
						</div>
					</ConfirmDialog>

					<ConfirmDialog
						open={rejectOpen}
						title="Reject request"
						description={`Provide a reason for rejecting submission ${record.id} (${record.customer.name}).`}
						confirmLabel={
							isSubmittingAction ? "Rejecting…" : "Confirm Rejection"
						}
						tone="danger"
						onCancel={() => {
							setRejectOpen(false);
							setRejectionReason("");
							setRejectionError(null);
						}}
						onConfirm={handleConfirmReject}
					>
						<div className={styles.rejectionModalField}>
							<Textarea
								label="Rejection reason"
								required
								rows={3}
								maxLength={500}
								placeholder="Explain why this vehicle submission cannot proceed..."
								value={rejectionReason}
								onChange={(e) => {
									setRejectionReason(e.target.value);
									if (rejectionError) setRejectionError(null);
								}}
								error={rejectionError ?? undefined}
							/>
						</div>
					</ConfirmDialog>

					<ConfirmDialog
						open={deleteOpen}
						title="Delete request"
						description={`Archive or remove submission ${record.id} (${record.customer.name})? Soft deletion should be enforced by the backend.`}
						confirmLabel={isSubmittingAction ? "Deleting…" : "Confirm Delete"}
						tone="danger"
						onCancel={() => setDeleteOpen(false)}
						onConfirm={handleConfirmDelete}
					/>
				</>
			)}
		</div>
	);
}
