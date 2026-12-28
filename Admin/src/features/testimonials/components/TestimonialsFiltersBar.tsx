import type { FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Button, Card, CardContent, Input, Select } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { TESTIMONIAL_STATUS_OPTIONS, type TestimonialFilterState } from "../types";

const STATUS_FILTER_OPTIONS = [
	{ label: "All statuses", value: "All" },
	...TESTIMONIAL_STATUS_OPTIONS.map((s) => ({ label: s, value: s })),
];

const RATING_FILTER_OPTIONS = [
	{ label: "All ratings", value: "All" },
	{ label: "5 Stars", value: "5" },
	{ label: "4+ Stars", value: "4+" },
	{ label: "3+ Stars", value: "3+" },
	{ label: "Unrated only", value: "unrated" },
];

export interface TestimonialsFiltersBarProps {
	draftFilters: TestimonialFilterState;
	onDraftChange: (next: TestimonialFilterState) => void;
	onApply: () => void;
	onClear: () => void;
	matchedCount: number;
	totalCount: number;
	isBackendConnected: boolean;
}

export function TestimonialsFiltersBar({
	draftFilters,
	onDraftChange,
	onApply,
	onClear,
	matchedCount,
	totalCount,
	isBackendConnected,
}: TestimonialsFiltersBarProps) {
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
							placeholder="Customer name"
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
							label="Rating"
							options={RATING_FILTER_OPTIONS}
							value={draftFilters.rating}
							onChange={(e) =>
								onDraftChange({ ...draftFilters, rating: e.target.value })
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
									matching testimonials
								</>
							) : (
								"0 matching testimonials (backend testimonials API not connected)"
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
