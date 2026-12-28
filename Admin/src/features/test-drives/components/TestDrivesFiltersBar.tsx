import type { FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button, Card, CardContent, Input, Select } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { TEST_DRIVE_STATUS_OPTIONS, type TestDriveFilters } from "../types";

const STATUS_FILTER_OPTIONS = [
	{ label: "All statuses", value: "All" },
	...TEST_DRIVE_STATUS_OPTIONS.map((s) => ({ label: s, value: s })),
];

export interface TestDrivesFiltersBarProps {
	draftFilters: TestDriveFilters;
	onDraftChange: (filters: TestDriveFilters) => void;
	onApply: () => void;
	onClear: () => void;
	availableBrands: string[];
	availableStaff: string[];
	matchedCount: number;
	totalCount: number;
	isBackendConnected: boolean;
}

export function TestDrivesFiltersBar({
	draftFilters,
	onDraftChange,
	onApply,
	onClear,
	availableBrands,
	availableStaff,
	matchedCount,
	totalCount,
	isBackendConnected,
}: TestDrivesFiltersBarProps) {
	const brandOptions = [
		{
			label:
				availableBrands.length > 0 ? "All brands" : "All brands (unavailable)",
			value: "All",
		},
		...availableBrands.map((brand) => ({ label: brand, value: brand })),
	];
	const staffOptions = [
		{
			label:
				availableStaff.length > 0
					? "All assigned staff"
					: "All staff (unavailable)",
			value: "All",
		},
		...availableStaff.map((staff) => ({ label: staff, value: staff })),
	];

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onApply();
	};

	return (
		<Card>
			<CardContent>
				<form onSubmit={handleSubmit} className={shared.filterForm}>
					<div className={shared.filterGrid5}>
						<Input
							label="Search"
							placeholder="Name, phone, request ID, vehicle ID"
							value={draftFilters.search}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, search: e.target.value })
							}
						/>
						<Select
							label="Status"
							options={STATUS_FILTER_OPTIONS}
							value={draftFilters.status}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, status: e.target.value })
							}
						/>
						<Select
							label="Vehicle brand"
							options={brandOptions}
							value={draftFilters.brand}
							disabled={availableBrands.length === 0}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, brand: e.target.value })
							}
						/>
						<Input
							label="Date"
							type="date"
							value={draftFilters.date}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, date: e.target.value })
							}
						/>
						<Select
							label="Assigned staff"
							options={staffOptions}
							value={draftFilters.assignedStaff}
							disabled={availableStaff.length === 0}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, assignedStaff: e.target.value })
							}
						/>
					</div>

					<div className={shared.filterFooter}>
						<p className={shared.filterCount}>
							{isBackendConnected ? (
								<>
									Showing{" "}
									<span className={shared.filterCountStrong}>
										{matchedCount}
									</span>{" "}
									of{" "}
									<span className={shared.filterCountStrong}>{totalCount}</span>{" "}
									matching requests
								</>
							) : (
								"0 matching requests (backend test drive API not connected)"
							)}
						</p>
						<div className={shared.filterActions}>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								leftIcon={<X size={16} aria-hidden="true" />}
								onClick={onClear}
							>
								Clear Filters
							</Button>
							<Button
								type="submit"
								variant="secondary"
								size="sm"
								leftIcon={<Search size={16} aria-hidden="true" />}
							>
								Apply Filters
							</Button>
						</div>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
