export interface TestimonialFilterState {
	search: string;
	status: string;
	rating: string;
}

export const DEFAULT_TESTIMONIAL_FILTERS: TestimonialFilterState = {
	search: "",
	status: "All",
	rating: "All",
};

export const TESTIMONIAL_STATUS_OPTIONS = [
	"Draft",
	"Published",
	"Unpublished",
] as const;
