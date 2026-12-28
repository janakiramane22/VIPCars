import { useMemo, useState } from "react";
import { Lock, ServerOff, ShieldAlert } from "lucide-react";
import { useAuth, usePermission } from "../../app/auth/useAuth";
import {
	Card,
	CardContent,
	CardHeader,
	PageHeader,
	StatePanel,
} from "../../components/ui";
import shared from "../../styles/AdminFeature.module.css";
import { ExportControls } from "./components/ExportControls";
import { ReportCategorySections } from "./components/ReportCategorySections";
import { ReportFiltersBar } from "./components/ReportFiltersBar";
import styles from "./Reports.module.css";
import type { ReportFilterValues } from "./schema";
import { REPORT_CATEGORIES, type ReportBundle } from "./types";
import { computePresetDates } from "./utils/datePresets";

const EMPTY_REPORT_BUNDLE: ReportBundle = {
	inventory: {
		totalInventory: null,
		availableVehicles: null,
		soldVehicles: null,
		statusDistribution: [],
		additionsOverTime: [],
	},
	sales: {
		totalVehiclesSold: null,
		soldInDateRange: null,
		averageActualSellingPriceInr: null,
		salesByModel: [],
		salesByPriceRange: [],
		salesTrendsOverTime: [],
	},
	enquiries: {
		totalEnquiries: null,
		assignedCount: null,
		unassignedCount: null,
		byCategory: [],
		byStatus: [],
		byPriority: [],
		overTime: [],
		followUpEventsCount: null,
	},
	sellExchange: {
		totalSellRequests: null,
		totalExchangeRequests: null,
		assignedCount: null,
		unassignedCount: null,
		byStatus: [],
		byInspectionStatus: [],
		valuationEventsCount: null,
		overTime: [],
	},
	testDrives: {
		totalRequests: null,
		scheduledConfirmedCount: null,
		completedCount: null,
		cancelledCount: null,
		rescheduledCount: null,
		byStatus: [],
		staffAssignmentDistribution: [],
		overTime: [],
	},
	staffActivity: {
		totalRecordedActions: null,
		vehicleUpdates: null,
		enquiryUpdates: null,
		exchangeUpdates: null,
		testDriveUpdates: null,
		permissionChanges: null,
		actionsByStaff: [],
	},
};

export function ReportsPage() {
	const { isBackendConnected, user } = useAuth();
	const hasViewPermission = usePermission("reports.view");
	const hasExportPermission = usePermission("reports.export");
	const canViewReports = Boolean(user && hasViewPermission);
	const canExportReports = user ? hasExportPermission : false;

	const initialDates = useMemo(() => computePresetDates("last-30-days"), []);
	const [appliedFilters, setAppliedFilters] = useState<ReportFilterValues>({
		preset: "last-30-days",
		startDate: initialDates.startDate,
		endDate: initialDates.endDate,
		category: "all",
	});

	if (!canViewReports) {
		return (
			<div className={shared.pageStack}>
				<PageHeader
					title="Reports & Analytics"
					description="Review dealership activity and operational performance using verified business data."
				/>
				<StatePanel
					tone="error"
					icon={<Lock size={20} />}
					title="Access restricted"
					description="Your account does not have reports.view permission. Contact the dealership Manager if you require reporting access."
				/>
			</div>
		);
	}

	const handleClear = () => {
		const defaults = computePresetDates("last-30-days");
		setAppliedFilters({
			preset: "last-30-days",
			startDate: defaults.startDate,
			endDate: defaults.endDate,
			category: "all",
		});
	};

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Reports & Analytics"
				description="Review dealership activity and operational performance using verified business data."
				actions={
					<ExportControls
						canExport={canExportReports}
						isBackendConnected={isBackendConnected}
						hasReportData={false}
					/>
				}
			/>

			{!isBackendConnected && (
				<StatePanel
					icon={<ServerOff size={20} />}
					title="Reporting backend not connected"
					description="All metrics below display '—' (Unavailable) rather than zero or sample figures. Verified counts, charts, and CSV/PDF exports will populate once the reporting APIs are connected."
				/>
			)}

			<ReportFiltersBar
				appliedFilters={appliedFilters}
				onApply={setAppliedFilters}
				onClear={handleClear}
			/>

			<Card>
				<CardHeader
					title="Report Categories"
					description="Select a category in the filter bar above or review all six operational areas below."
				/>
				<CardContent>
					<div className={styles.categoryGrid}>
						{REPORT_CATEGORIES.map((cat) => {
							const isSelected =
								appliedFilters.category === "all" ||
								appliedFilters.category === cat.id;
							return (
								<button
									key={cat.id}
									type="button"
									onClick={() =>
										setAppliedFilters((prev) => ({
											...prev,
											category: prev.category === cat.id ? "all" : cat.id,
										}))
									}
									className={`${styles.categoryBtn} ${
										isSelected ? styles.categoryBtnActive : ""
									}`}
								>
									<span className={styles.categoryTitle}>{cat.title}</span>
									<span className={styles.categoryDesc}>{cat.description}</span>
								</button>
							);
						})}
					</div>
				</CardContent>
			</Card>

			<ReportCategorySections
				selectedCategory={appliedFilters.category}
				bundle={EMPTY_REPORT_BUNDLE}
			/>

			<div className={shared.boundaryNotice}>
				<ShieldAlert size={16} className={shared.boundaryIcon} aria-hidden="true" />
				<p>
					Access to reports (reports.view) and exports (reports.export) is enforced by backend RBAC on every reporting endpoint.
					Unavailable values (&apos;—&apos;) are kept distinct from verified zero counts (0).
				</p>
			</div>
		</div>
	);
}
