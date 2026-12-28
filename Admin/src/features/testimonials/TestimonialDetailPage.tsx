import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
	AlertCircle,
	ArrowLeft,
	Clock,
	Globe,
	Info,
	Lock,
	Pencil,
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
	PageHeader,
	StatePanel,
} from "../../components/ui";
import { apiClient } from "../../services/apiClient";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { formatIndianDate } from "../enquiries/utils/formatters";
import { TestimonialPreviewCard } from "./components/TestimonialPreviewCard";
import styles from "./Testimonials.module.css";
import {
	getTestimonialStatusBadgeVariant,
	normalizeTestimonialRecord,
} from "./utils/formatters";

type PendingDetailAction = "publish" | "unpublish" | "delete" | null;

export function TestimonialDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { isBackendConnected, user } = useAuth();
	const hasView = usePermission("testimonials.view");
	const hasEdit = usePermission("testimonials.edit");
	const hasPublish = usePermission("testimonials.publish");
	const hasDelete = usePermission("testimonials.delete");

	const canView = Boolean(user && hasView);
	const canEdit = Boolean(user && hasEdit);
	const canPublish = user ? hasPublish : false;
	const canDelete = user ? hasDelete : false;

	const [pendingAction, setPendingAction] = useState<PendingDetailAction>(null);
	const [isMutating, setIsMutating] = useState(false);
	const [actionNotice, setActionNotice] = useState<string | null>(null);

	const { status, data, error, refetch } = useApiRequest(
		`/api/admin/testimonials/${encodeURIComponent(id ?? "")}`,
		{ enabled: isBackendConnected && canView && Boolean(id) },
	);

	const record = useMemo(
		() => (status === "success" ? normalizeTestimonialRecord(data) : null),
		[status, data],
	);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Testimonial Details"
					description="Review customer feedback and publication status."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have testimonials.view permission."
				/>
			</div>
		);
	}

	const handleConfirmAction = async () => {
		if (!pendingAction || !record) return;

		if (!isBackendConnected) {
			setActionNotice(
				`Action (${pendingAction}) requires an active backend connection and Manager-level authorisation.`,
			);
			setPendingAction(null);
			return;
		}

		if (
			pendingAction === "publish" &&
			record.customerConsentConfirmed !== true
		) {
			setActionNotice(
				"Cannot publish testimonial without confirmed customer consent.",
			);
			setPendingAction(null);
			return;
		}

		setIsMutating(true);
		setActionNotice(null);
		try {
			if (pendingAction === "delete") {
				await apiClient.delete(
					`/api/admin/testimonials/${encodeURIComponent(record.id)}`,
				);
				navigate("/testimonials");
				return;
			}

			const nextStatus =
				pendingAction === "publish" ? "Published" : "Unpublished";
			await apiClient.patch(
				`/api/admin/testimonials/${encodeURIComponent(record.id)}/status`,
				{ status: nextStatus },
			);
			setPendingAction(null);
			setActionNotice(`Testimonial status updated to ${nextStatus}.`);
			await refetch();
		} catch (err: unknown) {
			setActionNotice(
				err instanceof Error
					? err.message
					: "Unable to complete action. Please try again.",
			);
			setPendingAction(null);
		} finally {
			setIsMutating(false);
		}
	};

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Testimonial Details"
				description={
					id
						? `Reviewing testimonial ${id}`
						: "Customer feedback, consent status, and publication preview."
				}
				actions={
					<Link to="/testimonials" className={shared.secondaryLinkBtn}>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Testimonials</span>
					</Link>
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
					title="Cannot load testimonial without backend"
					description={`Testimonial ID (${id ?? "unknown"}) cannot be fetched because no backend API or database is connected.`}
					action={
						<Link to="/testimonials" className={shared.primaryLinkBtn}>
							Return to Testimonials
						</Link>
					}
				/>
			) : status === "loading" ? (
				<StatePanel
					icon={<Clock size={20} />}
					title="Loading testimonial…"
					description={`Fetching testimonial ${id ?? ""} from the backend.`}
				/>
			) : status === "error" || !record ? (
				<StatePanel
					tone="error"
					icon={<AlertCircle size={20} />}
					title="Testimonial unavailable"
					description={
						error?.message ||
						`Testimonial ${id ?? "unknown"} could not be retrieved from the backend.`
					}
					action={
						<Link to="/testimonials" className={shared.primaryLinkBtn}>
							Return to Testimonials
						</Link>
					}
				/>
			) : (
				<>
					<div className={shared.grid2}>
						<Card>
							<CardHeader
								title="Customer & Publication Metadata"
								action={
									<Badge
										variant={getTestimonialStatusBadgeVariant(record.status)}
									>
										{record.status}
									</Badge>
								}
							/>
							<CardContent>
								<dl className={shared.detailGrid2}>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Customer name</dt>
										<dd className={shared.detailValue}>{record.customerName}</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Language</dt>
										<dd className={shared.detailValue}>
											{record.language === "ta" ? "Tamil" : "English"}
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Vehicle information</dt>
										<dd className={shared.detailValue}>
											{[record.vehiclePurchased, record.vehicleModel]
												.filter(Boolean)
												.join(" · ") || "Not provided"}
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Purchase date</dt>
										<dd className={shared.detailValue}>
											{record.purchaseDate
												? formatIndianDate(record.purchaseDate)
												: "Not provided"}
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Customer consent</dt>
										<dd className={shared.detailValue}>
											{record.customerConsentConfirmed
												? "Confirmed"
												: "Not confirmed"}
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Created</dt>
										<dd className={shared.tdSecondary}>
											{record.createdAt
												? formatIndianDate(record.createdAt)
												: "Unavailable"}
										</dd>
									</div>
									<div className={shared.detailField}>
										<dt className={shared.detailLabel}>Last updated</dt>
										<dd className={shared.tdSecondary}>
											{record.updatedAt
												? formatIndianDate(record.updatedAt)
												: "Unavailable"}
										</dd>
									</div>
								</dl>

								<div className={styles.detailActionsBar}>
									{canEdit && (
										<Link
											to={`/testimonials/${encodeURIComponent(record.id)}/edit`}
											className={shared.secondaryLinkBtnSm}
										>
											<Pencil size={16} aria-hidden="true" />
											<span>Edit</span>
										</Link>
									)}
									<Button
										size="sm"
										variant="secondary"
										disabled={!canPublish || isMutating}
										leftIcon={<Globe size={16} aria-hidden="true" />}
										onClick={() =>
											setPendingAction(
												record.status === "Published" ? "unpublish" : "publish",
											)
										}
									>
										{record.status === "Published" ? "Unpublish" : "Publish"}
									</Button>
									<Button
										size="sm"
										variant="danger"
										disabled={!canDelete || isMutating}
										leftIcon={<Trash2 size={16} aria-hidden="true" />}
										onClick={() => setPendingAction("delete")}
									>
										Delete
									</Button>
								</div>
							</CardContent>
						</Card>

						<TestimonialPreviewCard
							customerName={record.customerName}
							photoUrl={record.photoUrl ?? null}
							title={record.title}
							content={record.content}
							rating={record.rating}
							vehicleReference={
								[record.vehiclePurchased, record.vehicleModel]
									.filter(Boolean)
									.join(" · ") || undefined
							}
							language={record.language}
						/>
					</div>

					<ConfirmDialog
						open={Boolean(pendingAction)}
						title={
							pendingAction === "delete"
								? "Delete Testimonial?"
								: pendingAction === "publish"
									? "Publish Testimonial?"
									: "Unpublish Testimonial?"
						}
						description="This action requires an active backend connection and Manager-level authorisation."
						confirmLabel={
							isMutating
								? "Processing…"
								: pendingAction === "delete"
									? "Delete"
									: "Confirm"
						}
						tone={pendingAction === "delete" ? "danger" : "primary"}
						onConfirm={handleConfirmAction}
						onCancel={() => setPendingAction(null)}
					/>
				</>
			)}
		</div>
	);
}
