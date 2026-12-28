import { Badge, Card, CardContent, CardHeader } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { formatInr } from "../../vehicles/utils/formatters";
import styles from "../Reports.module.css";
import type { ReportBundle, ReportCategoryId } from "../types";
import { ReportChartCard } from "./ReportChartCard";

function formatMetric(
	value: number | null,
	formatter?: (val: number) => string,
): { display: string; isUnavailable: boolean } {
	if (value === null) return { display: "—", isUnavailable: true };
	return {
		display: formatter ? formatter(value) : value.toLocaleString("en-IN"),
		isUnavailable: false,
	};
}

interface ReportMetricTileProps {
	label: string;
	value: number | null;
	formatter?: (val: number) => string;
	note?: string;
}

function ReportMetricTile({ label, value, formatter, note }: ReportMetricTileProps) {
	const { display, isUnavailable } = formatMetric(value, formatter);
	return (
		<div className={styles.metricTile}>
			<p className={styles.metricLabel}>{label}</p>
			<p className={isUnavailable ? styles.metricValueMuted : styles.metricValue}>
				{display}
			</p>
			<p className={styles.metricNote}>
				{isUnavailable ? "Unavailable" : (note ?? "Verified")}
			</p>
		</div>
	);
}

export interface ReportCategorySectionsProps {
	selectedCategory: string;
	bundle: ReportBundle;
}

export function ReportCategorySections({
	selectedCategory,
	bundle,
}: ReportCategorySectionsProps) {
	const show = (id: ReportCategoryId) =>
		selectedCategory === "all" || selectedCategory === id;

	return (
		<div className={shared.pageStack}>
			{show("inventory") && (
				<section
					aria-labelledby="report-inventory-heading"
					className={styles.sectionStack}
				>
					<Card>
						<CardHeader
							title="1. Inventory Reports"
							description="Current showroom stock and availability status distribution."
							action={<Badge variant="neutral">Inventory</Badge>}
						/>
						<CardContent>
							<h3 id="report-inventory-heading" className="sr-only">
								Inventory Reports
							</h3>
							<div className={shared.summaryGrid3}>
								<ReportMetricTile
									label="Total Inventory"
									value={bundle.inventory.totalInventory}
								/>
								<ReportMetricTile
									label="Available Vehicles"
									value={bundle.inventory.availableVehicles}
								/>
								<ReportMetricTile
									label="Sold Vehicles"
									value={bundle.inventory.soldVehicles}
								/>
							</div>
						</CardContent>
					</Card>

					<div className={shared.grid2}>
						<ReportChartCard
							title="Inventory Status Distribution"
							description="Available vs. Sold counts from verified inventory records."
							data={bundle.inventory.statusDistribution.map((s) => ({
								label: s.status,
								value: s.count,
							}))}
						/>
						<ReportChartCard
							title="Inventory Additions Over Time"
							description="Vehicles added within the selected reporting period."
							data={bundle.inventory.additionsOverTime}
						/>
					</div>
				</section>
			)}

			{show("sales") && (
				<section
					aria-labelledby="report-sales-heading"
					className={styles.sectionStack}
				>
					<Card>
						<CardHeader
							title="2. Sales Reports"
							description="Completed sales using verified transaction prices only (listing prices are excluded)."
							action={<Badge variant="neutral">Sales</Badge>}
						/>
						<CardContent>
							<h3 id="report-sales-heading" className="sr-only">
								Sales Reports
							</h3>
							<div className={shared.summaryGrid3}>
								<ReportMetricTile
									label="Total Vehicles Sold"
									value={bundle.sales.totalVehiclesSold}
								/>
								<ReportMetricTile
									label="Sold in Selected Period"
									value={bundle.sales.soldInDateRange}
								/>
								<ReportMetricTile
									label="Average Selling Price"
									value={bundle.sales.averageActualSellingPriceInr}
									formatter={formatInr}
									note="Actual sale prices only"
								/>
							</div>
						</CardContent>
					</Card>

					<div className={shared.grid2}>
						<ReportChartCard
							title="Sales by Vehicle Model"
							description="Completed sales grouped by vehicle model."
							data={bundle.sales.salesByModel}
						/>
						<ReportChartCard
							title="Sales by Price Range"
							description="Completed sales grouped by INR price bracket."
							data={bundle.sales.salesByPriceRange}
						/>
					</div>
				</section>
			)}

			{show("enquiries") && (
				<section
					aria-labelledby="report-enquiries-heading"
					className={styles.sectionStack}
				>
					<Card>
						<CardHeader
							title="3. Customer Enquiry Reports"
							description="Enquiry volume by category, status, priority, and staff assignment."
							action={<Badge variant="neutral">Enquiries</Badge>}
						/>
						<CardContent>
							<h3 id="report-enquiries-heading" className="sr-only">
								Customer Enquiry Reports
							</h3>
							<div className={shared.summaryGrid4}>
								<ReportMetricTile
									label="Total Enquiries"
									value={bundle.enquiries.totalEnquiries}
								/>
								<ReportMetricTile
									label="Assigned Enquiries"
									value={bundle.enquiries.assignedCount}
								/>
								<ReportMetricTile
									label="Unassigned Enquiries"
									value={bundle.enquiries.unassignedCount}
								/>
								<ReportMetricTile
									label="Recorded Follow-up Events"
									value={bundle.enquiries.followUpEventsCount}
								/>
							</div>
						</CardContent>
					</Card>

					<div className={shared.grid2}>
						<ReportChartCard
							title="Enquiries by Category"
							description="Breakdown across Buy, Sell, Exchange, Test Drive, Finance, and General."
							data={bundle.enquiries.byCategory.map((c) => ({
								label: c.category,
								value: c.count,
							}))}
						/>
						<ReportChartCard
							title="Enquiries by Status"
							description="Current workflow status distribution."
							data={bundle.enquiries.byStatus.map((s) => ({
								label: s.status,
								value: s.count,
							}))}
						/>
					</div>
				</section>
			)}

			{show("sell-exchange") && (
				<section
					aria-labelledby="report-exchange-heading"
					className={styles.sectionStack}
				>
					<Card>
						<CardHeader
							title="4. Sell & Exchange Reports"
							description="Customer sell and exchange submissions (estimated valuations are not treated as completed sales)."
							action={<Badge variant="neutral">Sell &amp; Exchange</Badge>}
						/>
						<CardContent>
							<h3 id="report-exchange-heading" className="sr-only">
								Sell &amp; Exchange Reports
							</h3>
							<div className={shared.summaryGrid4}>
								<ReportMetricTile
									label="Total Sell Requests"
									value={bundle.sellExchange.totalSellRequests}
								/>
								<ReportMetricTile
									label="Total Exchange Requests"
									value={bundle.sellExchange.totalExchangeRequests}
								/>
								<ReportMetricTile
									label="Assigned Requests"
									value={bundle.sellExchange.assignedCount}
								/>
								<ReportMetricTile
									label="Recorded Valuation Events"
									value={bundle.sellExchange.valuationEventsCount}
								/>
							</div>
						</CardContent>
					</Card>

					<div className={shared.grid2}>
						<ReportChartCard
							title="Sell & Exchange Status Distribution"
							description="Requests grouped by review stage."
							data={bundle.sellExchange.byStatus.map((s) => ({
								label: s.status,
								value: s.count,
							}))}
						/>
						<ReportChartCard
							title="Inspection Status Distribution"
							description="Physical inspection progress across submissions."
							data={bundle.sellExchange.byInspectionStatus.map((s) => ({
								label: s.status,
								value: s.count,
							}))}
						/>
					</div>
				</section>
			)}

			{show("test-drives") && (
				<section
					aria-labelledby="report-testdrives-heading"
					className={styles.sectionStack}
				>
					<Card>
						<CardHeader
							title="5. Test Drive Reports"
							description="Confirmed appointments, completions, cancellations, and reschedules (customer preferred slots are excluded from confirmed counts)."
							action={<Badge variant="neutral">Test Drives</Badge>}
						/>
						<CardContent>
							<h3 id="report-testdrives-heading" className="sr-only">
								Test Drive Reports
							</h3>
							<div className={styles.metricGrid5}>
								<ReportMetricTile
									label="Total Requests"
									value={bundle.testDrives.totalRequests}
								/>
								<ReportMetricTile
									label="Confirmed Scheduled"
									value={bundle.testDrives.scheduledConfirmedCount}
								/>
								<ReportMetricTile
									label="Completed"
									value={bundle.testDrives.completedCount}
								/>
								<ReportMetricTile
									label="Reschedule Requested"
									value={bundle.testDrives.rescheduledCount}
								/>
								<ReportMetricTile
									label="Cancelled"
									value={bundle.testDrives.cancelledCount}
								/>
							</div>
						</CardContent>
					</Card>

					<div className={shared.grid2}>
						<ReportChartCard
							title="Test Drive Status Distribution"
							description="Requests grouped by scheduling status."
							data={bundle.testDrives.byStatus.map((s) => ({
								label: s.status,
								value: s.count,
							}))}
						/>
						<ReportChartCard
							title="Staff Assignment Distribution"
							description="Confirmed and active test drives by assigned staff member."
							data={bundle.testDrives.staffAssignmentDistribution}
						/>
					</div>
				</section>
			)}

			{show("staff-activity") && (
				<section
					aria-labelledby="report-staff-heading"
					className={styles.sectionStack}
				>
					<Card>
						<CardHeader
							title="6. Staff Activity Reports"
							description="Derived strictly from recorded backend audit events (no synthetic performance scores)."
							action={<Badge variant="neutral">Audit Events</Badge>}
						/>
						<CardContent>
							<h3 id="report-staff-heading" className="sr-only">
								Staff Activity Reports
							</h3>
							<div className={shared.detailGrid3}>
								<ReportMetricTile
									label="Total Recorded Actions"
									value={bundle.staffActivity.totalRecordedActions}
								/>
								<ReportMetricTile
									label="Vehicle Updates"
									value={bundle.staffActivity.vehicleUpdates}
								/>
								<ReportMetricTile
									label="Enquiry Updates"
									value={bundle.staffActivity.enquiryUpdates}
								/>
								<ReportMetricTile
									label="Sell & Exchange Updates"
									value={bundle.staffActivity.exchangeUpdates}
								/>
								<ReportMetricTile
									label="Test Drive Updates"
									value={bundle.staffActivity.testDriveUpdates}
								/>
								<ReportMetricTile
									label="Permission Changes"
									value={bundle.staffActivity.permissionChanges}
								/>
							</div>
						</CardContent>
					</Card>

					<ReportChartCard
						title="Recorded Audit Actions by Staff"
						description="Only verified server-side audit events are counted."
						data={bundle.staffActivity.actionsByStaff}
					/>
				</section>
			)}
		</div>
	);
}
