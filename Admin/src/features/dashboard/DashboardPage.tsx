import { useMemo } from "react";
import { Link } from "react-router";
import {
	CarFront,
	CheckCircle2,
	Clock,
	Landmark,
	Lock,
	PlusCircle,
	RefreshCw,
	ShoppingBag,
	Tag,
} from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import { PageHeader, StatePanel } from "../../components/ui";
import { useApiRequest } from "../../services/useApiRequest";
import shared from "../../styles/AdminFeature.module.css";
import type { DashboardFollowUpsResponse } from "../../types/dashboard";
import { BUY_REQUESTS_ENDPOINTS } from "../buy-requests/services/buyRequestsApi";
import { OverviewStatCard } from "./components/OverviewStatCard";
import { PendingFollowUpsCard } from "./components/PendingFollowUpsCard";
import { QuickActionsCard } from "./components/QuickActionsCard";
import { RecentActivityCard } from "./components/RecentActivityCard";
import styles from "./Dashboard.module.css";
import {
	buildRecentActivityTimeline,
	computeRequestAnalytics,
	extractBuySummaryCounts,
	extractFinanceSummaryCounts,
	extractVehicleSummaryCounts,
} from "./utils/normalizers";

export function DashboardPage() {
	const { isBackendConnected, user } = useAuth();
	const hasDashboardView = usePermission("dashboard.view");
	const hasVehiclesRead = usePermission("vehicles.read");
	const hasVehiclesCreate = usePermission("vehicles.create");
	const hasBuyView = usePermission("buyRequests.view");
	const hasFinanceView = usePermission("enquiries.view");
	const hasSellView = usePermission("exchange.view");
	const hasCustomersView = usePermission("customers.view");
	const hasTestimonialsView = usePermission("testimonials.view");
	const hasSettingsView = usePermission("settings.view");

	const canViewDashboard = Boolean(user && hasDashboardView);
	const canViewVehicles = Boolean(user && hasVehiclesRead);
	const canViewBuyRequests = Boolean(user && hasBuyView);
	const canViewFinance = Boolean(user && hasFinanceView);
	const canViewSell = Boolean(user && hasSellView);
	const canViewFollowUps = Boolean(user && (hasFinanceView || hasSellView));
	const hasAnyModuleAccess =
		canViewDashboard ||
		canViewVehicles ||
		canViewBuyRequests ||
		canViewFinance ||
		canViewSell ||
		Boolean(user && (hasCustomersView || hasTestimonialsView || hasSettingsView));

	const vehiclesRequest = useApiRequest("/vehicles", {
		enabled: isBackendConnected && canViewDashboard && canViewVehicles,
	});
	const buyRequestsRequest = useApiRequest(BUY_REQUESTS_ENDPOINTS.list, {
		enabled: isBackendConnected && canViewDashboard && canViewBuyRequests,
	});
	const financeEnquiriesRequest = useApiRequest("/finance-enquiries", {
		enabled: isBackendConnected && canViewDashboard && canViewFinance,
	});
	const sellRequestsRequest = useApiRequest(
		"/sell-requests?includeExchange=false",
		{ enabled: isBackendConnected && canViewDashboard && canViewSell },
	);
	const followUpsRequest = useApiRequest<DashboardFollowUpsResponse>(
		"/dashboard/follow-ups",
		{ enabled: isBackendConnected && canViewDashboard && canViewFollowUps },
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

	if (!canViewDashboard) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Dashboard"
					description="Dealership overview of showroom inventory, pending customer requests, and recent activity."
				/>
				<StatePanel
					tone={hasAnyModuleAccess ? "error" : "neutral"}
					icon={<Lock size={20} />}
					title={hasAnyModuleAccess ? "Access restricted" : "No access assigned"}
					description={
						hasAnyModuleAccess
							? "Your account does not have dashboard.view permission. Contact the dealership Manager for access."
							: "No access has been assigned to your account. Please contact your Manager."
					}
				/>
			</div>
		);
	}

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Dashboard"
				description="Dealership overview of showroom inventory, pending customer requests, and recent activity."
				actions={
					hasVehiclesCreate ? (
						<Link to="/vehicles/new" className={shared.primaryLinkBtn}>
							<PlusCircle size={16} aria-hidden="true" />
							<span>Add New Vehicle</span>
						</Link>
					) : undefined
				}
			/>

			{/* Section 1 – Business Overview */}
			{canViewVehicles && (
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
			)}

			{/* Section 2 – Pending Actions */}
			{(canViewBuyRequests || canViewSell || canViewFinance) && (
				<section aria-labelledby="dash-pending-actions" className={styles.sectionBlock}>
					<div className={styles.sectionHeadingRow}>
						<h2 id="dash-pending-actions" className={styles.sectionTitle}>
							Pending Actions
						</h2>
						<p className={styles.sectionSub}>Customer requests requiring review</p>
					</div>
					<div className={shared.summaryGrid3}>
						{canViewBuyRequests && (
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
						)}
						{canViewSell && (
							<OverviewStatCard
								label="Sell Requests"
								value={requestAnalytics.pendingSell}
								icon={RefreshCw}
								statusTone="warning"
								liveSubText="Sell requests awaiting review"
								isLoading={isBackendConnected && sellRequestsRequest.isLoading}
								error={sellRequestsRequest.error}
								to="/sell-requests"
							/>
						)}
						{canViewFinance && (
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
						)}
					</div>
				</section>
			)}

			{/* Section 3 – Quick Actions */}
			<section aria-label="Quick Actions" className={styles.sectionBlock}>
				<QuickActionsCard />
			</section>

			{/* Section 4 – Pending Follow-ups */}
			{canViewFollowUps && (
				<section aria-label="Pending Follow-ups" className={styles.sectionBlock}>
					<PendingFollowUpsCard
						data={followUpsRequest.status === "success" ? followUpsRequest.data : null}
						isBackendConnected={isBackendConnected}
						isLoading={isBackendConnected && followUpsRequest.isLoading}
						error={followUpsRequest.error}
					/>
				</section>
			)}

			{/* Section 5 – Recent Activity */}
			<section
				aria-labelledby="dash-recent-overview"
				className={styles.sectionBlock}
			>
				<div className={styles.sectionHeadingRow}>
					<h2 id="dash-recent-overview" className={styles.sectionTitle}>
						Recent Activity
					</h2>
					<p className={styles.sectionSub}>Latest recorded dealership events</p>
				</div>

				<RecentActivityCard
					events={recentActivity}
					isBackendConnected={isBackendConnected}
					isLoading={activityLoading}
					error={activityError}
				/>
			</section>
		</div>
	);
}
