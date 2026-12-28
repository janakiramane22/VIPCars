import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
	CarFront,
	CheckCircle2,
	Clock,
	Landmark,
	PlusCircle,
	RefreshCw,
	ShoppingBag,
	Tag,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader } from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { DashboardFollowUpsResponse } from "../../types/dashboard";
import { BUY_REQUESTS_ENDPOINTS } from "../buy-requests/services/buyRequestsApi";
import { OverviewStatCard } from "./components/OverviewStatCard";
import { PendingFollowUpsCard } from "./components/PendingFollowUpsCard";
import { QuickActionsCard } from "./components/QuickActionsCard";
import { RecentActivityCard } from "./components/RecentActivityCard";
import { RecentInventoryCard } from "./components/RecentInventoryCard";
import { RecentRequestsCard } from "./components/RecentRequestsCard";
import styles from "./Dashboard.module.css";
import {
	buildRecentActivityTimeline,
	computeRequestAnalytics,
	extractBuySummaryCounts,
	extractFinanceSummaryCounts,
	extractVehicleSummaryCounts,
	normalizeRecentUnifiedRequests,
	normalizeRecentVehicles,
} from "./utils/normalizers";

export function DashboardPage() {
	const { isBackendConnected, user } = useAuth();
	const hasBuyView = usePermission("buyRequests.view");
	const canViewBuyRequests = Boolean(user && hasBuyView);
	const [recentView, setRecentView] = useState("requests");

	const vehiclesRequest = useApiRequest("/vehicles", {
		enabled: isBackendConnected,
	});
	const buyRequestsRequest = useApiRequest(BUY_REQUESTS_ENDPOINTS.list, {
		enabled: isBackendConnected && canViewBuyRequests,
	});
	const financeEnquiriesRequest = useApiRequest("/finance-enquiries", {
		enabled: isBackendConnected,
	});
	const sellRequestsRequest = useApiRequest(
		"/sell-requests?includeExchange=false",
		{ enabled: isBackendConnected },
	);
	const followUpsRequest = useApiRequest<DashboardFollowUpsResponse>(
		"/dashboard/follow-ups",
		{ enabled: isBackendConnected },
	);

	const vehicleCounts = useMemo(
		() =>
			isBackendConnected && vehiclesRequest.status === "success"
				? extractVehicleSummaryCounts(vehiclesRequest.data)
				: {
						totalVehicles: null,
						availableVehicles: null,
						reservedVehicles: null,
						soldVehicles: null,
					},
		[isBackendConnected, vehiclesRequest.status, vehiclesRequest.data],
	);

	const requestAnalytics = useMemo(
		() =>
			isBackendConnected && sellRequestsRequest.status === "success"
				? computeRequestAnalytics(sellRequestsRequest.data)
				: {
						pendingSell: null,
					},
		[isBackendConnected, sellRequestsRequest.status, sellRequestsRequest.data],
	);

	const financeSummary = useMemo(
		() =>
			isBackendConnected && financeEnquiriesRequest.status === "success"
				? extractFinanceSummaryCounts(financeEnquiriesRequest.data)
				: { total: null, pendingReview: null, eligible: null, notEligible: null },
		[isBackendConnected, financeEnquiriesRequest.status, financeEnquiriesRequest.data],
	);

	const buySummary = useMemo(
		() =>
			isBackendConnected && buyRequestsRequest.status === "success"
				? extractBuySummaryCounts(buyRequestsRequest.data)
				: { total: null, pending: null, contacted: null, interested: null, closed: null },
		[isBackendConnected, buyRequestsRequest.status, buyRequestsRequest.data],
	);

	const recentRequests = useMemo(() => {
		if (!isBackendConnected) return [];
		const sellPayload =
			sellRequestsRequest.status === "success" ? sellRequestsRequest.data : null;
		const financePayload =
			financeEnquiriesRequest.status === "success"
				? financeEnquiriesRequest.data
				: null;
		const buyPayload =
			buyRequestsRequest.status === "success" ? buyRequestsRequest.data : null;
		if (!sellPayload && !financePayload && !buyPayload) return [];
		return normalizeRecentUnifiedRequests(sellPayload, financePayload, 6, buyPayload);
	}, [
		isBackendConnected,
		sellRequestsRequest.status,
		sellRequestsRequest.data,
		financeEnquiriesRequest.status,
		financeEnquiriesRequest.data,
		buyRequestsRequest.status,
		buyRequestsRequest.data,
	]);

	const recentInventory = useMemo(
		() =>
			isBackendConnected && vehiclesRequest.status === "success"
				? normalizeRecentVehicles(vehiclesRequest.data)
				: [],
		[isBackendConnected, vehiclesRequest.status, vehiclesRequest.data],
	);

	const recentActivity = useMemo(() => {
		if (!isBackendConnected) return [];
		const vehPayload =
			vehiclesRequest.status === "success" ? vehiclesRequest.data : null;
		const sellPayload =
			sellRequestsRequest.status === "success" ? sellRequestsRequest.data : null;
		const financePayload =
			financeEnquiriesRequest.status === "success"
				? financeEnquiriesRequest.data
				: null;
		const buyPayload =
			buyRequestsRequest.status === "success" ? buyRequestsRequest.data : null;
		if (!vehPayload && !sellPayload && !financePayload && !buyPayload) return [];
		return buildRecentActivityTimeline(
			vehPayload,
			sellPayload,
			financePayload,
			7,
			buyPayload,
		);
	}, [
		isBackendConnected,
		vehiclesRequest.status,
		vehiclesRequest.data,
		sellRequestsRequest.status,
		sellRequestsRequest.data,
		financeEnquiriesRequest.status,
		financeEnquiriesRequest.data,
		buyRequestsRequest.status,
		buyRequestsRequest.data,
	]);

	const requestsLoading =
		isBackendConnected &&
		(sellRequestsRequest.isLoading || financeEnquiriesRequest.isLoading) &&
		recentRequests.length === 0;
	const requestsError =
		sellRequestsRequest.error || financeEnquiriesRequest.error || null;

	const activityLoading =
		isBackendConnected &&
		(vehiclesRequest.isLoading ||
			sellRequestsRequest.isLoading ||
			financeEnquiriesRequest.isLoading) &&
		recentActivity.length === 0;
	const activityError =
		vehiclesRequest.error ||
		sellRequestsRequest.error ||
		financeEnquiriesRequest.error ||
		null;

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Dashboard"
				description="Dealership overview of showroom inventory, pending customer requests, and recent activity."
				actions={
					<Link to="/vehicles/new" className={shared.primaryLinkBtn}>
						<PlusCircle size={16} aria-hidden="true" />
						<span>Add New Vehicle</span>
					</Link>
				}
			/>

			{/* Section 1 – Business Overview */}
			<section aria-labelledby="dash-business-overview" className={styles.sectionBlock}>
				<div className={styles.sectionHeadingRow}>
					<h2 id="dash-business-overview" className={styles.sectionTitle}>
						Business Overview
					</h2>
					<p className={styles.sectionSub}>Live showroom inventory status</p>
				</div>
				<div className={shared.summaryGrid4}>
					<OverviewStatCard
						label="Total Vehicles"
						value={vehicleCounts.totalVehicles}
						icon={CarFront}
						isLoading={isBackendConnected && vehiclesRequest.isLoading}
						error={vehiclesRequest.error}
						to="/vehicles"
					/>
					<OverviewStatCard
						label="Available Vehicles"
						value={vehicleCounts.availableVehicles}
						icon={CheckCircle2}
						statusTone="success"
						isLoading={isBackendConnected && vehiclesRequest.isLoading}
						error={vehiclesRequest.error}
						to="/vehicles?availability=Available"
					/>
					<OverviewStatCard
						label="Reserved Vehicles"
						value={vehicleCounts.reservedVehicles}
						icon={Clock}
						statusTone="warning"
						isLoading={isBackendConnected && vehiclesRequest.isLoading}
						error={vehiclesRequest.error}
						to="/vehicles?availability=Reserved"
					/>
					<OverviewStatCard
						label="Sold Vehicles"
						value={vehicleCounts.soldVehicles}
						icon={Tag}
						isLoading={isBackendConnected && vehiclesRequest.isLoading}
						error={vehiclesRequest.error}
						to="/vehicles?availability=Sold"
					/>
				</div>
			</section>

			{/* Section 2 – Pending Actions */}
			<section aria-labelledby="dash-pending-actions" className={styles.sectionBlock}>
				<div className={styles.sectionHeadingRow}>
					<h2 id="dash-pending-actions" className={styles.sectionTitle}>
						Pending Actions
					</h2>
					<p className={styles.sectionSub}>Customer requests requiring review</p>
				</div>
				<div className={shared.summaryGrid3}>
					<OverviewStatCard
						label="Buy Requests"
						value={buySummary.pending}
						icon={ShoppingBag}
						statusTone="warning"
						liveSubText={
							typeof buySummary.total === "number"
								? `Pending review (${buySummary.total} total)`
								: "Pending review"
						}
						isLoading={isBackendConnected && buyRequestsRequest.isLoading}
						error={buyRequestsRequest.error}
						to="/buy-requests"
					/>
					<OverviewStatCard
						label="Pending Sell"
						value={requestAnalytics.pendingSell}
						icon={RefreshCw}
						statusTone="warning"
						liveSubText="Sell requests awaiting review"
						isLoading={isBackendConnected && sellRequestsRequest.isLoading}
						error={sellRequestsRequest.error}
						to="/sell-requests"
					/>
					<OverviewStatCard
						label="Finance Enquiries"
						value={financeSummary.pendingReview}
						icon={Landmark}
						statusTone="warning"
						liveSubText={
							typeof financeSummary.total === "number"
								? `Pending review (${financeSummary.total} total)`
								: "Pending review"
						}
						isLoading={isBackendConnected && financeEnquiriesRequest.isLoading}
						error={financeEnquiriesRequest.error}
						to="/finance-enquiries"
					/>
				</div>
			</section>

			{/* Section 3 – Quick Actions */}
			<section aria-label="Quick Actions" className={styles.sectionBlock}>
				<QuickActionsCard />
			</section>

			{/* Section 4 – Pending Follow-ups */}
			<section aria-label="Pending Follow-ups" className={styles.sectionBlock}>
				<PendingFollowUpsCard
					data={followUpsRequest.status === "success" ? followUpsRequest.data : null}
					isBackendConnected={isBackendConnected}
					isLoading={isBackendConnected && followUpsRequest.isLoading}
					error={followUpsRequest.error}
				/>
			</section>

			{/* Section 5 – Recent Overview */}
			<section
				aria-labelledby="dash-recent-overview"
				className={styles.sectionBlock}
			>
				<div className={styles.recentOverviewHeader}>
					<h2 id="dash-recent-overview" className={styles.sectionTitle}>
						Recent Overview
					</h2>
					<select
						id="dash-recent-overview-select"
						aria-label="Recent Overview view"
						className={styles.recentOverviewSelect}
						value={recentView}
						onChange={(event) => setRecentView(event.target.value)}
					>
						<option value="requests">Recent Requests</option>
						<option value="inventory">Recent Inventory</option>
						<option value="activity">Recent Activity</option>
					</select>
				</div>

				{recentView === "requests" && (
					<RecentRequestsCard
						items={recentRequests}
						isBackendConnected={isBackendConnected}
						isLoading={requestsLoading}
						error={requestsError}
					/>
				)}

				{recentView === "inventory" && (
					<RecentInventoryCard
						items={recentInventory}
						isBackendConnected={isBackendConnected}
						isLoading={isBackendConnected && vehiclesRequest.isLoading}
						error={vehiclesRequest.error}
					/>
				)}

				{recentView === "activity" && (
					<RecentActivityCard
						events={recentActivity}
						isBackendConnected={isBackendConnected}
						isLoading={activityLoading}
						error={activityError}
					/>
				)}
			</section>
		</div>
	);
}
