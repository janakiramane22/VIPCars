import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
	FileEdit,
	Globe,
	Info,
	Lock,
	MessageSquareQuote,
	PlusCircle,
	ShieldAlert,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { ConfirmDialog, PageHeader, StatePanel } from "../../components/ui";
import { apiClient } from "../../services/apiClient";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { OverviewStatCard } from "../dashboard/components/OverviewStatCard";
import { TestimonialsFiltersBar } from "./components/TestimonialsFiltersBar";
import { TestimonialsTable } from "./components/TestimonialsTable";
import {
	DEFAULT_TESTIMONIAL_FILTERS,
	type TestimonialFilterState,
} from "./types";
import {
	extractTestimonialCollection,
	extractTestimonialSummaryCounts,
	filterTestimonials,
	normalizeTestimonialRecord,
	type NormalizedTestimonial,
} from "./utils/formatters";

interface PendingListAction {
	type: "publish" | "unpublish" | "delete";
	record: NormalizedTestimonial;
}

export function TestimonialsPage() {
	const { isBackendConnected, user } = useAuth();
	const hasView = usePermission("testimonials.view");
	const hasCreate = usePermission("testimonials.create");
	const hasEdit = usePermission("testimonials.edit");
	const hasPublish = usePermission("testimonials.publish");
	const hasDelete = usePermission("testimonials.delete");

	const canView = Boolean(user && hasView);
	const canCreate = Boolean(user && hasCreate);
	const canEdit = Boolean(user && hasEdit);
	const canPublish = user ? hasPublish : false;
	const canDelete = user ? hasDelete : false;

	const [draftFilters, setDraftFilters] = useState<TestimonialFilterState>(
		DEFAULT_TESTIMONIAL_FILTERS,
	);
	const [appliedFilters, setAppliedFilters] = useState<TestimonialFilterState>(
		DEFAULT_TESTIMONIAL_FILTERS,
	);
	const [pendingAction, setPendingAction] = useState<PendingListAction | null>(null);
	const [isMutating, setIsMutating] = useState(false);
	const [actionNotice, setActionNotice] = useState<string | null>(null);

	const { status, data, error, refetch } = useApiRequest(
		"/api/admin/testimonials",
		{ enabled: isBackendConnected && canView },
	);

	const records = useMemo<NormalizedTestimonial[]>(() => {
		if (!isBackendConnected || status !== "success") return [];
		return extractTestimonialCollection(data)
			.map(normalizeTestimonialRecord)
			.filter((r): r is NormalizedTestimonial => Boolean(r));
	}, [isBackendConnected, status, data]);

	const summaryCounts = useMemo(() => {
		if (!isBackendConnected || status !== "success") {
			return { total: null, published: null, draft: null, unpublished: null };
		}
		return extractTestimonialSummaryCounts(data);
	}, [isBackendConnected, status, data]);

	const filteredRecords = useMemo(
		() => filterTestimonials(records, appliedFilters),
		[records, appliedFilters],
	);

	if (!canView) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Testimonials"
					description="Manage genuine customer feedback and control which approved testimonials appear on the public VIP CARS website."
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

	const isLoading = isBackendConnected && status === "loading";

	const handleConfirmAction = async () => {
		if (!pendingAction) return;
		const { type, record } = pendingAction;

		if (!isBackendConnected) {
			setActionNotice(
				`Action (${type}) for ${record.customerName}'s testimonial requires an active backend connection and Manager-level authorisation.`,
			);
			setPendingAction(null);
			return;
		}

		if (type === "publish" && record.customerConsentConfirmed !== true) {
			setActionNotice(
				`Cannot publish ${record.customerName}'s testimonial without confirmed customer consent.`,
			);
			setPendingAction(null);
			return;
		}

		setIsMutating(true);
		setActionNotice(null);
		try {
			if (type === "delete") {
				await apiClient.delete(
					`/api/admin/testimonials/${encodeURIComponent(record.id)}`,
				);
				setActionNotice(
					`Testimonial by ${record.customerName} deleted.`,
				);
			} else {
				const nextStatus = type === "publish" ? "Published" : "Unpublished";
				await apiClient.patch(
					`/api/admin/testimonials/${encodeURIComponent(record.id)}/status`,
					{ status: nextStatus },
				);
				setActionNotice(
					`Testimonial by ${record.customerName} updated to ${nextStatus}.`,
				);
			}
			setPendingAction(null);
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
				title="Testimonials"
				description="Manage genuine customer feedback and control which approved testimonials appear on the public VIP CARS website."
				actions={
					canCreate ? (
						<Link to="/testimonials/new" className={shared.primaryLinkBtn}>
							<PlusCircle size={16} aria-hidden="true" />
							<span>Add Testimonial</span>
						</Link>
					) : undefined
				}
			/>

			<section aria-label="Testimonials summary" className={shared.summaryGrid4}>
				<OverviewStatCard
					label="Total Testimonials"
					value={summaryCounts.total}
					icon={MessageSquareQuote}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Published"
					value={summaryCounts.published}
					icon={Globe}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Draft"
					value={summaryCounts.draft}
					icon={FileEdit}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Unpublished"
					value={summaryCounts.unpublished}
					icon={Lock}
					isLoading={isLoading}
					error={error}
				/>
			</section>

			{actionNotice && (
				<div role="status" className={shared.noticeBannerSurface}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>{actionNotice}</p>
				</div>
			)}

			<TestimonialsFiltersBar
				draftFilters={draftFilters}
				onDraftChange={setDraftFilters}
				onApply={() => setAppliedFilters(draftFilters)}
				onClear={() => {
					setDraftFilters(DEFAULT_TESTIMONIAL_FILTERS);
					setAppliedFilters(DEFAULT_TESTIMONIAL_FILTERS);
				}}
				matchedCount={filteredRecords.length}
				totalCount={summaryCounts.total ?? records.length}
				isBackendConnected={isBackendConnected}
			/>

			<TestimonialsTable
				records={filteredRecords}
				isBackendConnected={isBackendConnected}
				isLoading={isLoading}
				error={error}
				canCreate={canCreate}
				canEdit={canEdit}
				canPublish={canPublish}
				canDelete={canDelete}
				onPublishToggle={(record) =>
					setPendingAction({
						type: record.status === "Published" ? "unpublish" : "publish",
						record,
					})
				}
				onDeleteRequest={(record) =>
					setPendingAction({ type: "delete", record })
				}
			/>

			<div className={shared.boundaryNotice}>
				<ShieldAlert size={16} className={shared.boundaryIcon} aria-hidden="true" />
				<p>
					Publishing, unpublishing, and deleting testimonials require Manager-approved permissions enforced by the backend.
					Public website display is strictly controlled by the backend public API (GET /api/testimonials).
				</p>
			</div>

			<ConfirmDialog
				open={Boolean(pendingAction)}
				title={
					pendingAction?.type === "delete"
						? "Delete Testimonial?"
						: pendingAction?.type === "publish"
							? "Publish Testimonial?"
							: "Unpublish Testimonial?"
				}
				description={
					pendingAction
						? `Confirm ${pendingAction.type} for ${pendingAction.record.customerName}'s testimonial. Requires backend connection and Manager-level authorisation.`
						: ""
				}
				confirmLabel={
					isMutating
						? "Processing…"
						: pendingAction?.type === "delete"
							? "Delete"
							: "Confirm"
				}
				tone={pendingAction?.type === "delete" ? "danger" : "primary"}
				onConfirm={handleConfirmAction}
				onCancel={() => setPendingAction(null)}
			/>
		</div>
	);
}
