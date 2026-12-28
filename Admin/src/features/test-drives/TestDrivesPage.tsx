import { useMemo, useState } from "react";
import {
	CalendarCheck2,
	CalendarClock,
	CheckCircle2,
	Inbox,
	ShieldAlert,
} from "lucide-react";
import { useAuth } from "../../app/auth/useAuth";
import { PageHeader } from "../../components/ui";
import shared from "../../styles/AdminFeature.module.css";
import { OverviewStatCard } from "../dashboard/components/OverviewStatCard";
import { TestDrivesFiltersBar } from "./components/TestDrivesFiltersBar";
import { TestDrivesTable } from "./components/TestDrivesTable";
import {
	DEFAULT_TEST_DRIVE_FILTERS,
	type TestDriveFilters,
	type TestDriveRecord,
} from "./types";
import { filterTestDrives } from "./utils/formatters";

export function TestDrivesPage() {
	const { isBackendConnected } = useAuth();
	const [draftFilters, setDraftFilters] = useState<TestDriveFilters>(
		DEFAULT_TEST_DRIVE_FILTERS,
	);
	const [appliedFilters, setAppliedFilters] = useState<TestDriveFilters>(
		DEFAULT_TEST_DRIVE_FILTERS,
	);

	const records = useMemo<TestDriveRecord[]>(() => [], []);
	const availableBrands = useMemo(
		() => Array.from(new Set(records.map((r) => r.vehicleBrand))).sort(),
		[records],
	);
	const availableStaff = useMemo(
		() =>
			Array.from(
				new Set(
					records
						.map((r) => r.assignedStaffName)
						.filter((name): name is string => Boolean(name)),
				),
			).sort(),
		[records],
	);
	const filteredRecords = useMemo(
		() => filterTestDrives(records, appliedFilters),
		[records, appliedFilters],
	);

	const totalCount = isBackendConnected ? records.length : null;
	const newCount = isBackendConnected
		? records.filter((r) => r.status === "New").length
		: null;
	const scheduledCount = isBackendConnected
		? records.filter((r) => r.status === "Scheduled").length
		: null;
	const completedCount = isBackendConnected
		? records.filter((r) => r.status === "Completed").length
		: null;

	return (
		<div className={shared.pageStack}>
			<PageHeader
				title="Test Drive Requests"
				description="Manage customer test drive enquiries and scheduling."
			/>

			<section aria-label="Test drive summary" className={shared.summaryGrid4}>
				<OverviewStatCard
					label="Total Requests"
					value={totalCount}
					icon={CalendarClock}
				/>
				<OverviewStatCard label="New Requests" value={newCount} icon={Inbox} />
				<OverviewStatCard
					label="Scheduled"
					value={scheduledCount}
					icon={CalendarCheck2}
				/>
				<OverviewStatCard
					label="Completed"
					value={completedCount}
					icon={CheckCircle2}
				/>
			</section>

			<TestDrivesFiltersBar
				draftFilters={draftFilters}
				onDraftChange={setDraftFilters}
				onApply={() => setAppliedFilters(draftFilters)}
				onClear={() => {
					setDraftFilters(DEFAULT_TEST_DRIVE_FILTERS);
					setAppliedFilters(DEFAULT_TEST_DRIVE_FILTERS);
				}}
				availableBrands={availableBrands}
				availableStaff={availableStaff}
				matchedCount={filteredRecords.length}
				totalCount={records.length}
				isBackendConnected={isBackendConnected}
			/>

			<TestDrivesTable
				records={filteredRecords}
				isBackendConnected={isBackendConnected}
			/>

			<div className={shared.boundaryNotice}>
				<ShieldAlert size={16} className={shared.boundaryIcon} aria-hidden="true" />
				<p>
					Confirming, rescheduling, or cancelling test drive appointments requires Manager or authorised Staff permissions enforced by the backend.
					Customer-submitted preferred dates are never treated as confirmed appointments.
				</p>
			</div>
		</div>
	);
}
