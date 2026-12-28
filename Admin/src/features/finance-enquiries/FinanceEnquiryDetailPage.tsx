import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import {
	AlertCircle,
	ArrowLeft,
	Clock,
	Lock,
	MessageCircle,
	Phone,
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
	Textarea,
} from "../../components/ui";
import { apiClient } from "../../services/apiClient";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { FinanceEligibilityStatus, FinanceEnquiryRecord } from "../../types/financeEnquiry";
import {
	CONTACT_STATUS_OPTIONS,
	ELIGIBILITY_STATUS_OPTIONS,
	formatFinanceWhatsAppHref,
	formatIndianDate,
	formatPhoneDisplay,
	formatTelHref,
	getContactBadgeVariant,
	getEligibilityBadgeVariant,
	getFinanceType,
	getFinanceTypeBadgeVariant,
} from "./utils/formatters";

interface DetailFieldProps {
	label: string;
	value?: string | null;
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

interface FinanceReviewFormProps {
	enquiry: FinanceEnquiryRecord;
	canManage: boolean;
	onSaved: () => Promise<unknown> | void;
}

function FinanceReviewForm({ enquiry, canManage, onSaved }: FinanceReviewFormProps) {
	const [eligibilityStatus, setEligibilityStatus] = useState<FinanceEligibilityStatus>(
		enquiry.eligibilityStatus || "Pending Review",
	);
	const [contactStatus, setContactStatus] = useState<string>(
		enquiry.contactStatus || "New",
	);
	const [internalNotes, setInternalNotes] = useState<string>(
		typeof enquiry.internalNotes === "string" ? enquiry.internalNotes : "",
	);
	const [isSaving, setIsSaving] = useState(false);
	const [saveNotice, setSaveNotice] = useState<string | null>(null);

	async function handleSaveReview(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!canManage || isSaving) return;
		setIsSaving(true);
		setSaveNotice(null);
		try {
			await apiClient.patch(
				`/finance-enquiries/${encodeURIComponent(enquiry.id)}`,
				{ eligibilityStatus, contactStatus, internalNotes },
			);
			setSaveNotice("Review status and internal notes saved.");
			await onSaved();
		} catch (err: unknown) {
			setSaveNotice(
				err instanceof Error ? err.message : "Unable to save review update.",
			);
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<form onSubmit={handleSaveReview} className={shared.formStack}>
			<Select
				label="Eligibility Status"
				value={eligibilityStatus}
				onChange={(e) => setEligibilityStatus(e.target.value as FinanceEligibilityStatus)}
				disabled={!canManage}
				options={ELIGIBILITY_STATUS_OPTIONS.map((s) => ({ label: s, value: s }))}
			/>
			<Select
				label="Contact / Review Status"
				value={contactStatus}
				onChange={(e) => setContactStatus(e.target.value)}
				disabled={!canManage}
				options={CONTACT_STATUS_OPTIONS.map((s) => ({ label: s, value: s }))}
			/>
			<Textarea
				label="Internal Review Notes"
				rows={4}
				value={internalNotes}
				onChange={(e) => setInternalNotes(e.target.value)}
				disabled={!canManage}
				placeholder="Add internal review notes, lender feedback, or callback details…"
			/>
			{saveNotice && <p className={shared.noticeText}>{saveNotice}</p>}
			<Button type="submit" disabled={!canManage || isSaving}>
				{isSaving ? "Saving…" : "Save Review"}
			</Button>
		</form>
	);
}

export function FinanceEnquiryDetailPage() {
	const { id } = useParams<{ id: string }>();
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("enquiries.view");
	const hasManagePermission = usePermission("enquiries.manage");
	const canView = Boolean(user && hasViewPermission);
	const canManage = Boolean(user && hasManagePermission);

	const { status, data, error, refetch } = useApiRequest<FinanceEnquiryRecord>(
		`/finance-enquiries/${encodeURIComponent(id ?? "")}`,
		{ enabled: isBackendConnected && canView && Boolean(id) },
	);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Finance Enquiry Details"
					actions={
						<Link to="/finance-enquiries" className={shared.secondaryLinkBtn}>
							<ArrowLeft size={16} aria-hidden="true" />
							<span>Back to Finance Enquiries</span>
						</Link>
					}
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have enquiries.view permission."
				/>
			</div>
		);
	}

	const telHref = data ? formatTelHref(data.phone) : null;
	const waHref = data ? formatFinanceWhatsAppHref(data) : null;
	const notesList = Array.isArray(data?.internalNotesList)
		? data.internalNotesList
		: Array.isArray(data?.internalNotes)
			? data.internalNotes
			: [];

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Finance Enquiry Details"
				description="Review customer finance requirements, eligibility, and follow-up."
				actions={
					<Link to="/finance-enquiries" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Finance Enquiries</span>
					</Link>
				}
			/>

			{status === "loading" && (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading finance enquiry…"
					description="Fetching details from the backend."
				/>
			)}
			{status === "error" && (
				<StatePanel
					tone="error"
					icon={<AlertCircle size={20} />}
					title="Unable to load finance enquiry"
					description={error?.message || "Enquiry not found."}
				/>
			)}

			{status === "success" && data && (
				<div className={shared.pageStack}>
					{data.insights?.duplicateWarning?.isPossibleDuplicate && (
						<div className={shared.warningBanner} role="alert">
							<AlertCircle size={18} aria-hidden="true" />
							<div>
								<strong>Possible Duplicate Submission:</strong> Same customer mobile
								and vehicle selection submitted within 24 hours. Earlier request:{" "}
								<Link
									to={`/finance-enquiries/${encodeURIComponent(
										data.insights.duplicateWarning.earlierRequestId,
									)}`}
								>
									<strong>
										{data.insights.duplicateWarning.earlierRequestId}
									</strong>
								</Link>{" "}
								({formatIndianDate(data.insights.duplicateWarning.earlierSubmittedAt)}).
							</div>
						</div>
					)}

					<div className={shared.detailGrid2}>
						<Card>
							<CardHeader
								title={data.customerName}
								description={`Reference ID: ${data.id} · Submitted ${formatIndianDate(data.submittedAt)}`}
								action={
									<div className={shared.inlineBadges}>
										<Badge variant={getFinanceTypeBadgeVariant(getFinanceType(data))}>
											{getFinanceType(data)}
										</Badge>
										<Badge variant={getEligibilityBadgeVariant(data.eligibilityStatus)}>
											{data.eligibilityStatus}
										</Badge>
										<Badge variant={getContactBadgeVariant(data.contactStatus)}>
											{data.contactStatus || "New"}
										</Badge>
									</div>
								}
							/>
							<CardContent>
								<dl className={shared.detailList}>
									<DetailField label="Enquiry Type" value={getFinanceType(data)} />
									<DetailField label="Phone" value={formatPhoneDisplay(data.phone)} mono />
									{data.email && <DetailField label="Email" value={data.email} />}
									<DetailField
										label="Selected Vehicle"
										value={
											data.selectedCarId
												? `${data.carLabel || data.selectedCarId}`
												: "General finance enquiry (no vehicle selected)"
										}
									/>
									{data.selectedCarId && (
										<DetailField label="Vehicle ID" value={data.selectedCarId} mono />
									)}
									<DetailField
										label="Vehicle Price"
										value={data.vehiclePrice ? `₹${data.vehiclePrice} lakh` : null}
									/>
									<DetailField
										label="Requested Loan Amount"
										value={data.requestedLoanAmount ? `₹${data.requestedLoanAmount}` : null}
									/>
									<DetailField
										label="Down Payment Budget"
										value={data.downPayment ? `₹${data.downPayment} lakh` : null}
									/>
									<DetailField
										label="Preferred Tenure"
										value={data.tenureMonths ? `${data.tenureMonths} months` : null}
									/>
									<DetailField
										label="Illustrative Rate"
										value={data.interestRate ? `${data.interestRate}% p.a.` : null}
									/>
									<DetailField
										label="Estimated Monthly EMI"
										value={
											data.estimatedEmi
												? `₹${Number(data.estimatedEmi).toLocaleString("en-IN")}/mo`
												: null
										}
									/>
									<DetailField label="Employment Type" value={data.employmentType} />
									<DetailField label="Monthly Income Range" value={data.incomeRange} />
									<DetailField label="Customer Message" value={data.message} />
									<DetailField
										label="Customer Consent"
										value={
											data.consent?.accepted
												? `Confirmed (${formatIndianDate(data.consent.acceptedAt)})`
												: "Not confirmed"
										}
									/>
								</dl>

								<div className={shared.inlineActions}>
									{waHref && (
										<a
											href={waHref}
											target="_blank"
											rel="noopener noreferrer"
											className={shared.primaryLinkBtn}
										>
											<MessageCircle size={16} aria-hidden="true" />
											<span>WhatsApp Customer</span>
										</a>
									)}
									{telHref && (
										<a href={telHref} className={shared.secondaryLinkBtn}>
											<Phone size={16} aria-hidden="true" />
											<span>Call Customer</span>
										</a>
									)}
								</div>
							</CardContent>
						</Card>

						<div className={shared.pageStack}>
							<InternalNotesSection
								requestLabel={`${data.id} · ${data.customerName}`}
								notes={notesList}
								notesEndpoint={`/finance-enquiries/${encodeURIComponent(data.id)}/notes`}
								canManage={canManage}
								onUpdated={() => refetch()}
							/>

							<Card>
								<CardHeader
									title="Eligibility & Follow-up Review"
									description="Mark eligibility, track contact status, and add internal notes."
								/>
								<CardContent>
									<FinanceReviewForm
										key={`${data.id}-${data.updatedAt || ""}`}
										enquiry={data}
										canManage={canManage}
										onSaved={refetch}
									/>
								</CardContent>
							</Card>

							<Card>
								<CardHeader title="Activity History" />
								<CardContent>
									<ul className={shared.timelineList}>
										{(data.activityHistory || []).map((act) => (
											<li key={act.id} className={shared.timelineItem}>
												<strong>{act.action}</strong>
												<span>
													{act.actorName} · {formatIndianDate(act.timestamp)}
												</span>
												{act.note && <p>{act.note}</p>}
											</li>
										))}
									</ul>
								</CardContent>
							</Card>

							<CustomerHistoryAccordion
								key={`fin-hist-${data.id}`}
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
				</div>
			)}
		</div>
	);
}
