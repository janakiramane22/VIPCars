import type { FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button, Card, CardContent, Input, Select } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { SELL_REQUEST_STATUS_OPTIONS, type SellRequestFilterState } from "../types";

const STATUS_FILTER_OPTIONS = [
	{ label: "All statuses", value: "All" },
	...SELL_REQUEST_STATUS_OPTIONS.map((s) => ({ label: s, value: s })),
];

export interface SellExchangeFiltersBarProps {
	draftFilters: SellRequestFilterState;
	onDraftChange: (next: SellRequestFilterState) => void;
	onApply: () => void;
	onClear: () => void;
	availableBrands: string[];
	matchedCount: number;
	totalCount: number;
	isBackendConnected: boolean;
}

export function SellExchangeFiltersBar({
	draftFilters,
	onDraftChange,
	onApply,
	onClear,
	availableBrands,
	matchedCount,
	totalCount,
	isBackendConnected,
}: SellExchangeFiltersBarProps) {
	const brandOptions = [
		{
			label:
				availableBrands.length > 0 ? "All brands" : "All brands (unavailable)",
			value: "All",
		},
		...availableBrands.map((brand) => ({ label: brand, value: brand })),
	];

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onApply();
	};

	return (
		<Card>
			<CardContent>
				<form onSubmit={handleSubmit} className={shared.filterForm}>
					<div className={shared.filterGrid3}>
						<Input
							label="Search"
							placeholder="Request ID, customer, phone, vehicle, or reg. no."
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
									matching submissions
								</>
							) : (
								"0 matching submissions (backend Sell Requests API not connected)"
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
