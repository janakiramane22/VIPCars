import { useMemo, useState } from "react";
import {
	CarFront,
	CheckCircle2,
	ClipboardCheck,
	Inbox,
	Info,
	Lock,
	ShieldAlert,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	AddNoteModal,
	ConfirmDialog,
	PageHeader,
	RequestInsightsModal,
	StatePanel,
	Textarea,
} from "../../components/ui";
import {
	clampPage,
	DEFAULT_QUEUE_PAGE_SIZE,
} from "../../components/ui/Pagination";
import { apiClient } from "../../services/apiClient";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import { OverviewStatCard } from "../dashboard/components/OverviewStatCard";
import { SellExchangeFiltersBar } from "./components/SellExchangeFiltersBar";
import {
	SellExchangeTable,
	type SellHistoryModalPayload,
} from "./components/SellExchangeTable";
import { validateRejectionReason } from "./schema";
import styles from "./SellRequests.module.css";
import {
	DEFAULT_SELL_REQUEST_FILTERS,
	type SellRequestFilterState,
} from "./types";
import {
	extractSellRequestCollection,
	extractSellRequestSummaryCounts,
	filterSellRequests,
	normalizeSellRequestRecord,
	type NormalizedSellRequest,
} from "./utils/formatters";

export function SellExchangePage() {
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("exchange.view");
	const hasManagePermission = usePermission("exchange.manage");
	const hasDeletePermission = usePermission("exchange.delete");
	const hasVehicleCreatePermission = usePermission("vehicles.create");

	const canViewRequests = Boolean(user && hasViewPermission);
	const canManageRequests = user
		? user.role === "manager" || hasManagePermission
		: true;
	const canDeleteRequests = user
		? user.role === "manager" || hasDeletePermission
		: false;
	const canAddVehicle = user
		? user.role === "manager" || hasVehicleCreatePermission
		: true;

	const [draftFilters, setDraftFilters] = useState<SellRequestFilterState>(
		DEFAULT_SELL_REQUEST_FILTERS,
	);
	const [appliedFilters, setAppliedFilters] = useState<SellRequestFilterState>(
		DEFAULT_SELL_REQUEST_FILTERS,
	);
	const [rejectTarget, setRejectTarget] = useState<NormalizedSellRequest | null>(null);
	const [rejectionReason, setRejectionReason] = useState("");
	const [rejectionError, setRejectionError] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<NormalizedSellRequest | null>(null);
	const [actionNotice, setActionNotice] = useState<string | null>(null);
	const [isSubmittingAction, setIsSubmittingAction] = useState(false);
	const [historyModal, setHistoryModal] = useState<SellHistoryModalPayload | null>(null);
	const [noteTarget, setNoteTarget] = useState<NormalizedSellRequest | null>(null);
	const [currentPage, setCurrentPage] = useState(1);

	const { status, data, error, refetch } = useApiRequest(
		"/sell-requests?includeExchange=false",
		{ enabled: isBackendConnected && canViewRequests },
	);

	const records = useMemo<NormalizedSellRequest[]>(() => {
		if (!isBackendConnected || status !== "success") return [];
		return extractSellRequestCollection(data)
			.map(normalizeSellRequestRecord)
			.filter((r): r is NormalizedSellRequest => Boolean(r));
	}, [isBackendConnected, status, data]);

	const summaryCounts = useMemo(() => {
		if (!isBackendConnected || status !== "success") {
			return {
				total: null,
				newCount: null,
				underReviewCount: null,
				approvedOrAddedCount: null,
			};
		}
		return extractSellRequestSummaryCounts(data);
	}, [isBackendConnected, status, data]);

	const availableBrands = useMemo(
		() =>
			Array.from(
				new Set(records.map((r) => r.vehicle.brand).filter(Boolean)),
			).sort(),
		[records],
	);

	const filteredRecords = useMemo(() => {
		const list = filterSellRequests(records, appliedFilters);
		return [...list].sort((a, b) => {
			const timeA = Date.parse(a.submittedAt || a.updatedAt || "") || 0;
			const timeB = Date.parse(b.submittedAt || b.updatedAt || "") || 0;
			return timeB - timeA || String(a.id).localeCompare(String(b.id));
		});
	}, [records, appliedFilters]);

	const safePage = clampPage(
		currentPage,
		filteredRecords.length,
		DEFAULT_QUEUE_PAGE_SIZE,
	);

	const paginatedRecords = useMemo(() => {
		const start = (safePage - 1) * DEFAULT_QUEUE_PAGE_SIZE;
		return filteredRecords.slice(start, start + DEFAULT_QUEUE_PAGE_SIZE);
	}, [filteredRecords, safePage]);

	if (!canViewRequests) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Sell Requests"
					description="Review customer Sell submissions."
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

	const isLoading = isBackendConnected && status === "loading";

	const handleConfirmReject = async () => {
		const reasonError = validateRejectionReason(rejectionReason);
		if (reasonError) {
			setRejectionError(reasonError);
			return;
		}
		if (!rejectTarget) return;

		if (!isBackendConnected) {
			setActionNotice(
				`Reject action validated for ${rejectTarget.id}. Backend API is not connected, so no changes were persisted.`,
			);
			setRejectTarget(null);
			setRejectionReason("");
			setRejectionError(null);
			return;
		}

		setIsSubmittingAction(true);
		try {
			await apiClient.patch(
				`/sell-requests/${encodeURIComponent(rejectTarget.id)}`,
				{
					status: "Rejected",
					rejectionReason: rejectionReason.trim(),
				},
			);
			setActionNotice(`Sell request ${rejectTarget.id} marked as Rejected.`);
			setRejectTarget(null);
			setRejectionReason("");
			setRejectionError(null);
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
		if (!deleteTarget) return;

		if (!isBackendConnected) {
			setActionNotice(
				`Delete action for ${deleteTarget.id} requires a connected backend API and RBAC authorization.`,
			);
			setDeleteTarget(null);
			return;
		}

		setIsSubmittingAction(true);
		try {
			await apiClient.delete(
				`/sell-requests/${encodeURIComponent(deleteTarget.id)}`,
			);
			setActionNotice(`Request ${deleteTarget.id} archived.`);
			setDeleteTarget(null);
			await refetch();
		} catch (err: unknown) {
			setActionNotice(
				err instanceof Error
					? err.message
					: "Unable to delete request. Please try again.",
			);
		} finally {
			setIsSubmittingAction(false);
		}
	};

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Sell Requests"
				description="Review customer Sell submissions."
			/>

			<section
				aria-label="Sell requests summary"
				className={shared.summaryGrid4}
			>
				<OverviewStatCard
					label="Total Submissions"
					value={summaryCounts.total}
					icon={CarFront}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="New"
					value={summaryCounts.newCount}
					icon={Inbox}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Under Review"
					value={summaryCounts.underReviewCount}
					icon={ClipboardCheck}
					isLoading={isLoading}
					error={error}
				/>
				<OverviewStatCard
					label="Approved / Added"
					value={summaryCounts.approvedOrAddedCount}
					icon={CheckCircle2}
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

			<SellExchangeFiltersBar
				draftFilters={draftFilters}
				onDraftChange={setDraftFilters}
				onApply={() => {
					setAppliedFilters(draftFilters);
					setCurrentPage(1);
				}}
				onClear={() => {
					setDraftFilters(DEFAULT_SELL_REQUEST_FILTERS);
					setAppliedFilters(DEFAULT_SELL_REQUEST_FILTERS);
					setCurrentPage(1);
				}}
				availableBrands={availableBrands}
				matchedCount={filteredRecords.length}
				totalCount={summaryCounts.total ?? records.length}
				isBackendConnected={isBackendConnected}
			/>

			<SellExchangeTable
				records={paginatedRecords}
				totalRecords={filteredRecords.length}
				currentPage={safePage}
				pageSize={DEFAULT_QUEUE_PAGE_SIZE}
				onPageChange={setCurrentPage}
				isBackendConnected={isBackendConnected}
				isLoading={isLoading}
				loadError={error}
				canManageRequests={canManageRequests}
				canAddVehicle={canAddVehicle}
				canDeleteRequests={canDeleteRequests}
				onRejectRequest={(item) => {
					setRejectTarget(item);
					setRejectionReason("");
					setRejectionError(null);
				}}
				onDeleteRequest={(item) => setDeleteTarget(item)}
				onOpenHistory={(modal) => setHistoryModal(modal)}
				onOpenNote={(item) => setNoteTarget(item)}
			/>

			<div className={shared.boundaryNotice}>
				<ShieldAlert size={16} className={shared.boundaryIcon} aria-hidden="true" />
				<p>
					Customer Sell submissions, status changes, rejection reasons,
					vehicle creation links, and soft deletion require backend API persistence,
					object storage for uploaded photos, and server-side RBAC enforcement.
				</p>
			</div>

			<ConfirmDialog
				open={Boolean(rejectTarget)}
				title="Reject request"
				description={
					rejectTarget
						? `Provide a reason for rejecting submission ${rejectTarget.id} (${rejectTarget.customer.name}).`
						: ""
				}
				confirmLabel={isSubmittingAction ? "Rejecting…" : "Confirm Rejection"}
				tone="danger"
				onCancel={() => {
					setRejectTarget(null);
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
				open={Boolean(deleteTarget)}
				title="Delete request"
				description={
					deleteTarget
						? `Archive or remove submission ${deleteTarget.id} (${deleteTarget.customer.name})? Soft deletion should be enforced by the backend.`
						: ""
				}
				confirmLabel={isSubmittingAction ? "Deleting…" : "Confirm Delete"}
				tone="danger"
				onCancel={() => setDeleteTarget(null)}
				onConfirm={handleConfirmDelete}
			/>

			<RequestInsightsModal
				open={Boolean(historyModal)}
				title={historyModal?.title || ""}
				subtitle={historyModal?.subtitle || ""}
				items={historyModal?.items || []}
				onClose={() => setHistoryModal(null)}
			/>

			<AddNoteModal
				open={Boolean(noteTarget)}
				requestLabel={
					noteTarget
						? `${noteTarget.id} · ${noteTarget.customer.name}`
						: ""
				}
				notesEndpoint={
					noteTarget
						? `/sell-requests/${encodeURIComponent(noteTarget.id)}/notes`
						: ""
				}
				latestNote={noteTarget?.latestNoteSummary ?? null}
				canManage={canManageRequests}
				onClose={() => setNoteTarget(null)}
				onSaved={() => refetch()}
			/>
		</div>
	);
}
