import { ApiError, type ApiRequestOptions } from "../services/apiClient";
import type { CustomerTimelineItem, InternalNote, RequestInsights } from "../types/common";
import type { DashboardFollowUpsResponse, FollowUpItem } from "../types/dashboard";
import type { VehicleRecord } from "../types/vehicle";
import { createInitialPreviewStore, type PreviewStore } from "./previewData";

let store: PreviewStore = createInitialPreviewStore();

export function resetPreviewStore(): void {
	store = createInitialPreviewStore();
}

function parseUrl(path: string): { pathname: string; params: URLSearchParams } {
	const [pathname, query = ""] = String(path || "").split("?");
	return {
		pathname,
		params: new URLSearchParams(query),
	};
}

function summarizeVehicles(list: VehicleRecord[]) {
	return {
		totalVehicles: list.length,
		availableVehicles: list.filter((v) => v.availability === "Available").length,
		reservedVehicles: list.filter((v) => v.availability === "Reserved").length,
		soldVehicles: list.filter((v) => v.availability === "Sold").length,
	};
}

function summarizeBuy(list: PreviewStore["buyEnquiries"]) {
	return {
		total: list.length,
		pending: list.filter((b) => b.status === "Pending").length,
		contacted: list.filter((b) => b.status === "Contacted").length,
		interested: list.filter((b) => b.status === "Interested").length,
		closed: list.filter((b) => b.status === "Closed").length,
	};
}

function summarizeSell(list: PreviewStore["sellRequests"]) {
	return {
		total: list.length,
		pending: list.filter((s) => s.status === "Pending").length,
		enquiry: list.filter((s) => s.status === "Enquiry").length,
		verified: list.filter((s) => s.status === "Verified").length,
		rejected: list.filter((s) => s.status === "Rejected").length,
	};
}

function summarizeFinance(list: PreviewStore["financeEnquiries"]) {
	return {
		total: list.length,
		pendingReview: list.filter((f) => f.eligibilityStatus === "Pending Review").length,
		eligible: list.filter((f) => f.eligibilityStatus === "Eligible").length,
		notEligible: list.filter((f) => f.eligibilityStatus === "Not Eligible").length,
	};
}

function summarizeTestimonials(list: PreviewStore["testimonials"]) {
	return {
		total: list.length,
		published: list.filter((t) => t.status === "Published").length,
		draft: list.filter((t) => t.status === "Draft").length,
		unpublished: list.filter((t) => t.status === "Unpublished").length,
	};
}

function buildCustomerTimeline(customerId: string): CustomerTimelineItem[] {
	const timeline: CustomerTimelineItem[] = [];
	for (const b of store.buyEnquiries) {
		if (b.customerId === customerId) {
			timeline.push({
				id: b.id,
				module: "Buy Request",
				title: `${b.vehicleLabel ?? ""} (${b.vehicleId})`,
				status: b.status,
				submittedAt: b.submittedAt || "",
				to: `/buy-requests/${encodeURIComponent(b.id)}`,
			});
		}
	}
	for (const s of store.sellRequests) {
		if (s.customerId === customerId) {
			timeline.push({
				id: s.id,
				module: "Sell Request",
				title: `${s.vehicle.year ?? ""} ${s.vehicle.brand ?? ""} ${s.vehicle.model ?? ""}`.trim(),
				status: s.status,
				submittedAt: s.submittedAt || "",
				to: `/sell-requests/${encodeURIComponent(s.id)}`,
			});
		}
	}
	for (const f of store.financeEnquiries) {
		if (f.customerId === customerId) {
			timeline.push({
				id: f.id,
				module: "Finance Enquiry",
				title: f.carLabel || "General Finance Enquiry",
				status: f.eligibilityStatus,
				submittedAt: f.submittedAt || "",
				to: `/finance-enquiries/${encodeURIComponent(f.id)}`,
			});
		}
	}
	return timeline.sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
}

function buildInsightsForCustomer(customerId?: string): RequestInsights | undefined {
	if (!customerId) return undefined;
	const customer = store.customers.find((c) => c.customerId === customerId);
	if (!customer) return undefined;
	return {
		customerProfile: customer,
		combinedCustomerHistory: buildCustomerTimeline(customerId),
	};
}

function buildDashboardFollowUps(): DashboardFollowUpsResponse {
	const todayStr = new Date().toISOString().slice(0, 10);
	const overdueItems: FollowUpItem[] = [];
	const upcomingItems: FollowUpItem[] = [];

	const collect = <T extends { id: string; internalNotes?: InternalNote[] | string }>(
		records: T[],
		moduleKey: "sell" | "finance",
		basePath: string,
		getCustomerName: (rec: T) => string,
	) => {
		for (const rec of records) {
			const notes = Array.isArray(rec.internalNotes) ? rec.internalNotes : [];
			for (const note of notes) {
				if (!note.followUpDate || note.followUpState !== "Pending") continue;
				const isOverdue = note.followUpDate < todayStr;
				const item: FollowUpItem = {
					id: note.id,
					module: moduleKey,
					requestId: rec.id,
					activityType: note.activityType || "Follow-up",
					customerName: getCustomerName(rec),
					note: note.note,
					followUpDate: note.followUpDate,
					followUpState: isOverdue ? "Overdue" : "Upcoming",
					to: `${basePath}/${encodeURIComponent(rec.id)}`,
				};
				if (isOverdue) overdueItems.push(item);
				else upcomingItems.push(item);
			}
		}
	};

	collect(store.sellRequests, "sell", "/sell-requests", (r) => r.customer?.name || "Customer");
	collect(store.financeEnquiries, "finance", "/finance-enquiries", (r) => r.customerName || "Customer");

	return {
		summary: {
			totalPending: overdueItems.length + upcomingItems.length,
			overdue: overdueItems.length,
			dueToday: 0,
			upcoming: upcomingItems.length,
		},
		overdueItems,
		upcomingItems,
	};
}

export async function handlePreviewApiRequest(
	path: string,
	options: ApiRequestOptions = {},
): Promise<unknown> {
	const method = String(options.method || "GET").toUpperCase();
	const { pathname, params } = parseUrl(path);

	if (method !== "GET" && method !== "HEAD") {
		throw new ApiError(
			"Local UI Preview is read-only. Business data changes cannot be saved.",
			403,
			"PREVIEW_READ_ONLY",
		);
	}

	if (pathname === "/dashboard/follow-ups") {
		return buildDashboardFollowUps();
	}

	if (pathname === "/vehicles") {
		return { items: [...store.vehicles], summary: summarizeVehicles(store.vehicles) };
	}

	const vehicleIdMatch = pathname.match(/^\/vehicles\/([^/]+)$/);
	if (vehicleIdMatch) {
		const id = decodeURIComponent(vehicleIdMatch[1]);
		const rec = store.vehicles.find((v) => v.id === id || v.vehicleId === id);
		if (!rec) throw new ApiError("Vehicle not found", 404, "NOT_FOUND");
		return { ...rec };
	}

	if (pathname === "/api/admin/buy-enquiries") {
		return { items: [...store.buyEnquiries], summary: summarizeBuy(store.buyEnquiries) };
	}

	const buyIdMatch = pathname.match(/^\/api\/admin\/buy-enquiries\/([^/]+)$/);
	if (buyIdMatch) {
		const id = decodeURIComponent(buyIdMatch[1]);
		const rec = store.buyEnquiries.find((b) => b.id === id);
		if (!rec) throw new ApiError("Buy request not found", 404, "NOT_FOUND");
		return { ...rec, insights: buildInsightsForCustomer(rec.customerId) };
	}

	if (pathname === "/sell-requests") {
		return { items: [...store.sellRequests], summary: summarizeSell(store.sellRequests) };
	}

	const sellIdMatch = pathname.match(/^\/sell-requests\/([^/]+)$/);
	if (sellIdMatch) {
		const id = decodeURIComponent(sellIdMatch[1]);
		const rec = store.sellRequests.find((s) => s.id === id);
		if (!rec) throw new ApiError("Sell request not found", 404, "NOT_FOUND");
		return { ...rec, insights: buildInsightsForCustomer(rec.customerId) };
	}

	if (pathname === "/finance-enquiries") {
		return { items: [...store.financeEnquiries], summary: summarizeFinance(store.financeEnquiries) };
	}

	const finIdMatch = pathname.match(/^\/finance-enquiries\/([^/]+)$/);
	if (finIdMatch) {
		const id = decodeURIComponent(finIdMatch[1]);
		const rec = store.financeEnquiries.find((f) => f.id === id);
		if (!rec) throw new ApiError("Finance enquiry not found", 404, "NOT_FOUND");
		return { ...rec, insights: buildInsightsForCustomer(rec.customerId) };
	}

	if (pathname === "/api/admin/customers") {
		const search = (params.get("search") || "").trim().toLowerCase();
		const sort = params.get("sort") || "latest";
		const list = store.customers.filter((c) => {
			if (!search) return true;
			return (
				c.customerId.toLowerCase().includes(search) ||
				c.primaryName.toLowerCase().includes(search) ||
				c.normalizedMobile.includes(search)
			);
		});
		if (sort === "oldest") {
			list.sort((a, b) => Date.parse(a.lastEnquiryAt || "") - Date.parse(b.lastEnquiryAt || ""));
		} else if (sort === "total_desc") {
			list.sort((a, b) => b.totalEnquiries - a.totalEnquiries);
		} else if (sort === "name_asc") {
			list.sort((a, b) => a.primaryName.localeCompare(b.primaryName));
		} else {
			list.sort((a, b) => Date.parse(b.lastEnquiryAt || "") - Date.parse(a.lastEnquiryAt || ""));
		}

		return {
			items: list,
			summary: {
				totalCustomers: store.customers.length,
				repeatCustomers: store.customers.filter((c) => c.isRepeatCustomer).length,
				nameMismatches: store.customers.filter((c) => c.hasNameMismatch).length,
			},
			pagination: { total: list.length, page: 1, totalPages: 1 },
		};
	}

	const custHistMatch = pathname.match(/^\/api\/admin\/customers\/([^/]+)\/history$/);
	if (custHistMatch) {
		const customerId = decodeURIComponent(custHistMatch[1]);
		const customer = store.customers.find((c) => c.customerId === customerId);
		if (!customer) throw new ApiError("Customer not found", 404, "NOT_FOUND");
		return { customer, timeline: buildCustomerTimeline(customerId) };
	}

	if (pathname === "/api/admin/testimonials") {
		return { items: [...store.testimonials], summary: summarizeTestimonials(store.testimonials) };
	}

	const testIdMatch = pathname.match(/^\/api\/admin\/testimonials\/([^/]+)$/);
	if (testIdMatch) {
		const id = decodeURIComponent(testIdMatch[1]);
		const rec = store.testimonials.find((t) => t.id === id);
		if (!rec) throw new ApiError("Testimonial not found", 404, "NOT_FOUND");
		return { ...rec };
	}

	if (pathname === "/api/admin/settings") {
		return JSON.parse(JSON.stringify(store.settings));
	}

	if (pathname === "/api/admin/settings/vehicle-filters") {
		return JSON.parse(JSON.stringify(store.vehicleFilters));
	}

	if (pathname === "/api/admin/settings/form-options") {
		return JSON.parse(JSON.stringify(store.formOptions));
	}

	throw new ApiError(`Preview endpoint not mocked: ${method} ${pathname}`, 404, "PREVIEW_NOT_FOUND");
}
