import type { FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button, Card, CardContent, Input, Select } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import type { VehicleFilterState } from "../types";
import type { AdminPriceRange } from "../utils/formatters";

const AVAILABILITY_FILTER_OPTIONS = [
	{ label: "All statuses", value: "All" },
	{ label: "Available", value: "Available" },
	{ label: "Reserved", value: "Reserved" },
	{ label: "Sold", value: "Sold" },
];

export interface InventoryFiltersBarProps {
	draftFilters: VehicleFilterState;
	onDraftChange: (next: VehicleFilterState) => void;
	onApply: () => void;
	onClear: () => void;
	availableBrands: string[];
	availableYears: Array<string | number>;
	priceRanges?: AdminPriceRange[];
	matchedCount: number;
	totalCount: number;
	isBackendConnected: boolean;
}

export function InventoryFiltersBar({
	draftFilters,
	onDraftChange,
	onApply,
	onClear,
	availableBrands,
	availableYears,
	priceRanges = [],
	matchedCount,
	totalCount,
	isBackendConnected,
}: InventoryFiltersBarProps) {
	const priceOptions = [
		{ label: "All prices", value: "All" },
		...priceRanges.map((range) => ({
			label: range.label,
			value: range.id,
		})),
	];
	const brandOptions = [
		{ label: "All brands", value: "All" },
		...availableBrands.map((brand) => ({ label: brand, value: brand })),
	];
	const yearOptions = [
		{ label: "All years", value: "All" },
		...availableYears.map((year) => ({ label: String(year), value: String(year) })),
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
						<div className={shared.filterSearchSpan}>
							<Input
								label="Search"
								placeholder="Name, ID, brand, model"
								value={draftFilters.search}
								onChange={(e) =>
									onDraftChange({ ...draftFilters, search: e.target.value })
								}
							/>
						</div>
						<Select
							label="Availability"
							options={AVAILABILITY_FILTER_OPTIONS}
							value={draftFilters.availability}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, availability: e.target.value })
							}
						/>
						<Select
							label="Brand"
							options={brandOptions}
							value={draftFilters.brand}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, brand: e.target.value })
							}
						/>
						<Select
							label="Year"
							options={yearOptions}
							value={draftFilters.year}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, year: e.target.value })
							}
						/>
						<Select
							label="Price range"
							options={priceOptions}
							value={draftFilters.priceRange}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, priceRange: e.target.value })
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
									matching records
								</>
							) : (
								"0 matching records (backend inventory API not connected)"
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
