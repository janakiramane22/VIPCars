import { ApiError, type ApiRequestOptions } from "../services/apiClient";
import type { CustomerTimelineItem, InternalNote, RequestInsights } from "../types/common";
import type { DashboardFollowUpsResponse, FollowUpItem } from "../types/dashboard";
import type { MediaImage } from "../types/media";
import type { VehicleRecord } from "../types/vehicle";
import { createInitialPreviewStore, DEMO_MANAGER_USER, type PreviewStore } from "./previewData";

let store: PreviewStore = createInitialPreviewStore();

export function resetPreviewStore(): void {
	store = createInitialPreviewStore();
}

function nowIso(): string {
	return new Date().toISOString();
}

function parseUrl(path: string): { pathname: string; params: URLSearchParams } {
	const [pathname, query = ""] = String(path || "").split("?");
	return {
		pathname,
		params: new URLSearchParams(query),
	};
}

function asRecord(value: unknown): Record<string, unknown> {
	return value && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: {};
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

function handleNotesMutation<T extends { id: string; internalNotes?: InternalNote[] | string; updatedAt?: string }>(
	collection: T[],
	id: string,
	noteId: string | null,
	method: string,
	rawBody: unknown,
): InternalNote {
	const record = collection.find((r) => r.id === id);
	if (!record) {
		throw new ApiError("Record not found", 404, "NOT_FOUND");
	}
	if (!Array.isArray(record.internalNotes)) record.internalNotes = [];
	const body = asRecord(rawBody);

	if (method === "POST") {
		const created: InternalNote = {
			id: `NOTE-${++store.nextSeq}`,
			note: String(body.note ?? "").trim(),
			activityType: typeof body.activityType === "string" ? body.activityType : "Note",
			followUpDate: typeof body.followUpDate === "string" ? body.followUpDate : null,
			followUpState: body.followUpDate ? "Pending" : null,
			createdByName: DEMO_MANAGER_USER.name,
			createdAt: nowIso(),
		};
		record.internalNotes.unshift(created);
		record.updatedAt = nowIso();
		return created;
	}

	if (method === "PATCH" && noteId) {
		const target = record.internalNotes.find((n) => n.id === noteId);
		if (!target) {
			throw new ApiError("Note not found", 404, "NOT_FOUND");
		}
		Object.assign(target, body);
		record.updatedAt = nowIso();
		return target;
	}

	throw new ApiError("Unsupported note operation", 400, "BAD_REQUEST");
}

export async function handlePreviewApiRequest(
	path: string,
	options: ApiRequestOptions = {},
): Promise<unknown> {
	const method = String(options.method || "GET").toUpperCase();
	const body = options.body;
	const { pathname, params } = parseUrl(path);

	if (pathname === "/auth/change-password" && method === "POST") {
		const payload = asRecord(body);
		if (!payload.currentPassword || !payload.newPassword) {
			throw new ApiError("Current and new password are required.", 400, "VALIDATION_ERROR");
		}
		return { success: true, message: "Password updated in local preview mode." };
	}

	if (pathname === "/dashboard/follow-ups" && method === "GET") {
		return buildDashboardFollowUps();
	}

	if (pathname === "/vehicles" && method === "GET") {
		return { items: [...store.vehicles], summary: summarizeVehicles(store.vehicles) };
	}
	if (pathname === "/vehicles" && method === "POST") {
		const payload = asRecord(body);
		const seq = ++store.nextSeq;
		const modelSlug =
			String(payload.model || "CAR").toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 6) || "CAR";
		const colorSlug =
			String(payload.colour || "STD").toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 3) || "STD";
		const id = `VIP-${modelSlug}-${colorSlug}-${seq}`;
		const created: VehicleRecord = {
			...(payload as Partial<VehicleRecord>),
			id,
			vehicleId: id,
			make: String(payload.make ?? ""),
			model: String(payload.model ?? ""),
			sellingPriceInr: Number(payload.sellingPriceInr ?? 0),
			availability: (payload.availability as VehicleRecord["availability"]) || "Available",
			isMechanicVerified: Boolean(payload.isMechanicVerified),
			images: [],
			createdAt: nowIso(),
			updatedAt: nowIso(),
		};
		if (typeof payload.sourceSellRequestId === "string" && payload.sourceSellRequestId) {
			const src = store.sellRequests.find((s) => s.id === payload.sourceSellRequestId);
			if (src) {
				src.status = "Converted to Inventory";
				src.linkedVehicleId = id;
				src.updatedAt = nowIso();
			}
		}
		store.vehicles.unshift(created);
		return created;
	}

	const vehicleImagesMatch = pathname.match(/^\/vehicles\/([^/]+)\/images$/);
	if (vehicleImagesMatch && method === "POST") {
		const id = decodeURIComponent(vehicleImagesMatch[1]);
		const vehicle = store.vehicles.find((v) => v.id === id || v.vehicleId === id);
		if (!vehicle) throw new ApiError("Vehicle not found", 404, "NOT_FOUND");
		const files = body instanceof FormData ? body.getAll("images") : [];
		const uploaded: MediaImage[] = files.map((file, idx) => ({
			id: `img-${++store.nextSeq}-${idx}`,
			name: file instanceof File ? file.name : `photo-${idx + 1}.jpg`,
			url: typeof URL !== "undefined" && file instanceof Blob ? URL.createObjectURL(file) : "",
		}));
		vehicle.images = [...(vehicle.images || []), ...uploaded];
		vehicle.updatedAt = nowIso();
		return { uploaded, images: vehicle.images };
	}

	const vehicleIdMatch = pathname.match(/^\/vehicles\/([^/]+)$/);
	if (vehicleIdMatch) {
		const id = decodeURIComponent(vehicleIdMatch[1]);
		const idx = store.vehicles.findIndex((v) => v.id === id || v.vehicleId === id);
		if (idx === -1) throw new ApiError("Vehicle not found", 404, "NOT_FOUND");
		if (method === "GET") return { ...store.vehicles[idx] };
		if (method === "PATCH") {
			const payload = asRecord(body);
			const current = store.vehicles[idx];
			let nextImages = current.images || [];
			if (Array.isArray(payload.retainedImageIds)) {
				const keep = new Set(payload.retainedImageIds.map((x) => String(x)));
				nextImages = nextImages.filter((img) => keep.has(String(img.id ?? img.url)));
			}
			const updated: VehicleRecord = {
				...current,
				...(payload as Partial<VehicleRecord>),
				images: nextImages,
				updatedAt: nowIso(),
			};
			store.vehicles[idx] = updated;
			return updated;
		}
		if (method === "DELETE") {
			store.vehicles.splice(idx, 1);
			return { success: true };
		}
	}

	if (pathname === "/api/admin/buy-enquiries" && method === "GET") {
		return { items: [...store.buyEnquiries], summary: summarizeBuy(store.buyEnquiries) };
	}
	const buyNoteMatch = pathname.match(/^\/api\/admin\/buy-enquiries\/([^/]+)\/notes(?:\/([^/]+))?$/);
	if (buyNoteMatch) {
		return handleNotesMutation(
			store.buyEnquiries,
			decodeURIComponent(buyNoteMatch[1]),
			buyNoteMatch[2] ? decodeURIComponent(buyNoteMatch[2]) : null,
			method,
			body,
		);
	}
	const buyStatusMatch = pathname.match(/^\/api\/admin\/buy-enquiries\/([^/]+)\/status$/);
	if (buyStatusMatch && method === "PATCH") {
		const payload = asRecord(body);
		const id = decodeURIComponent(buyStatusMatch[1]);
		const rec = store.buyEnquiries.find((b) => b.id === id);
		if (!rec) throw new ApiError("Buy request not found", 404, "NOT_FOUND");
		if (typeof payload.status === "string") {
			rec.status = payload.status as PreviewStore["buyEnquiries"][number]["status"];
		}
		rec.updatedAt = nowIso();
		return rec;
	}
	const buyIdMatch = pathname.match(/^\/api\/admin\/buy-enquiries\/([^/]+)$/);
	if (buyIdMatch) {
		const id = decodeURIComponent(buyIdMatch[1]);
		const rec = store.buyEnquiries.find((b) => b.id === id);
		if (!rec) throw new ApiError("Buy request not found", 404, "NOT_FOUND");
		if (method === "GET") return { ...rec, insights: buildInsightsForCustomer(rec.customerId) };
		if (method === "PATCH") {
			Object.assign(rec, asRecord(body), { updatedAt: nowIso() });
			return rec;
		}
	}

	if (pathname === "/sell-requests" && method === "GET") {
		return { items: [...store.sellRequests], summary: summarizeSell(store.sellRequests) };
	}
	const sellNoteMatch = pathname.match(/^\/sell-requests\/([^/]+)\/notes(?:\/([^/]+))?$/);
	if (sellNoteMatch) {
		return handleNotesMutation(
			store.sellRequests,
			decodeURIComponent(sellNoteMatch[1]),
			sellNoteMatch[2] ? decodeURIComponent(sellNoteMatch[2]) : null,
			method,
			body,
		);
	}
	const sellIdMatch = pathname.match(/^\/sell-requests\/([^/]+)$/);
	if (sellIdMatch) {
		const id = decodeURIComponent(sellIdMatch[1]);
		const idx = store.sellRequests.findIndex((s) => s.id === id);
		if (idx === -1) throw new ApiError("Sell request not found", 404, "NOT_FOUND");
		if (method === "GET") {
			const rec = store.sellRequests[idx];
			return { ...rec, insights: buildInsightsForCustomer(rec.customerId) };
		}
		if (method === "PATCH") {
			Object.assign(store.sellRequests[idx], asRecord(body), { updatedAt: nowIso() });
			return store.sellRequests[idx];
		}
		if (method === "DELETE") {
			store.sellRequests.splice(idx, 1);
			return { success: true };
		}
	}

	if (pathname === "/finance-enquiries" && method === "GET") {
		return { items: [...store.financeEnquiries], summary: summarizeFinance(store.financeEnquiries) };
	}
	const finNoteMatch = pathname.match(/^\/finance-enquiries\/([^/]+)\/notes(?:\/([^/]+))?$/);
	if (finNoteMatch) {
		return handleNotesMutation(
			store.financeEnquiries,
			decodeURIComponent(finNoteMatch[1]),
			finNoteMatch[2] ? decodeURIComponent(finNoteMatch[2]) : null,
			method,
			body,
		);
	}
	const finIdMatch = pathname.match(/^\/finance-enquiries\/([^/]+)$/);
	if (finIdMatch) {
		const id = decodeURIComponent(finIdMatch[1]);
		const rec = store.financeEnquiries.find((f) => f.id === id);
		if (!rec) throw new ApiError("Finance enquiry not found", 404, "NOT_FOUND");
		if (method === "GET") return { ...rec, insights: buildInsightsForCustomer(rec.customerId) };
		if (method === "PATCH") {
			Object.assign(rec, asRecord(body), { updatedAt: nowIso() });
			return rec;
		}
	}

	if (pathname === "/api/admin/customers" && method === "GET") {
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
	if (custHistMatch && method === "GET") {
		const customerId = decodeURIComponent(custHistMatch[1]);
		const customer = store.customers.find((c) => c.customerId === customerId);
		if (!customer) throw new ApiError("Customer not found", 404, "NOT_FOUND");
		return { customer, timeline: buildCustomerTimeline(customerId) };
	}

	if (pathname === "/api/admin/testimonials" && method === "GET") {
		return { items: [...store.testimonials], summary: summarizeTestimonials(store.testimonials) };
	}
	if (pathname === "/api/admin/testimonials" && method === "POST") {
		const payload = asRecord(body);
		const created = {
			...(payload as unknown as PreviewStore["testimonials"][number]),
			id: `TEST-${++store.nextSeq}`,
			status: (payload.status as PreviewStore["testimonials"][number]["status"]) || "Draft",
			photoUrl: null,
			createdAt: nowIso(),
			updatedAt: nowIso(),
		};
		store.testimonials.unshift(created);
		return created;
	}
	const testImgMatch = pathname.match(/^\/api\/admin\/testimonials\/([^/]+)\/image$/);
	if (testImgMatch && method === "POST") {
		const id = decodeURIComponent(testImgMatch[1]);
		const rec = store.testimonials.find((t) => t.id === id);
		if (!rec) throw new ApiError("Testimonial not found", 404, "NOT_FOUND");
		const file = body instanceof FormData ? body.get("image") : null;
		rec.photoUrl = typeof URL !== "undefined" && file instanceof Blob ? URL.createObjectURL(file) : rec.photoUrl;
		rec.updatedAt = nowIso();
		return rec;
	}
	const testStatusMatch = pathname.match(/^\/api\/admin\/testimonials\/([^/]+)\/status$/);
	if (testStatusMatch && method === "PATCH") {
		const payload = asRecord(body);
		const id = decodeURIComponent(testStatusMatch[1]);
		const rec = store.testimonials.find((t) => t.id === id);
		if (!rec) throw new ApiError("Testimonial not found", 404, "NOT_FOUND");
		if (typeof payload.status === "string") {
			rec.status = payload.status as PreviewStore["testimonials"][number]["status"];
		}
		rec.updatedAt = nowIso();
		return rec;
	}
	const testIdMatch = pathname.match(/^\/api\/admin\/testimonials\/([^/]+)$/);
	if (testIdMatch) {
		const id = decodeURIComponent(testIdMatch[1]);
		const idx = store.testimonials.findIndex((t) => t.id === id);
		if (idx === -1) throw new ApiError("Testimonial not found", 404, "NOT_FOUND");
		if (method === "GET") return { ...store.testimonials[idx] };
		if (method === "PATCH") {
			Object.assign(store.testimonials[idx], asRecord(body), { updatedAt: nowIso() });
			return store.testimonials[idx];
		}
		if (method === "DELETE") {
			store.testimonials.splice(idx, 1);
			return { success: true };
		}
	}

	if (pathname === "/api/admin/settings" && method === "GET") {
		return JSON.parse(JSON.stringify(store.settings));
	}
	if (pathname === "/api/admin/settings/business-profile" && method === "PATCH") {
		const payload = asRecord(body);
		Object.assign(store.settings.businessProfile, payload);
		if (payload.removeLogo) store.settings.businessProfile.logoUrl = null;
		return store.settings.businessProfile;
	}
	if (pathname === "/api/admin/settings/logo" && method === "POST") {
		const file = body instanceof FormData ? body.get("logo") : null;
		const url = typeof URL !== "undefined" && file instanceof Blob ? URL.createObjectURL(file) : null;
		if (url) store.settings.businessProfile.logoUrl = url;
		return { logoUrl: store.settings.businessProfile.logoUrl };
	}
	if (pathname === "/api/admin/settings/contact-info" && method === "PATCH") {
		Object.assign(store.settings.contactInfo, asRecord(body));
		return store.settings.contactInfo;
	}
	if (pathname === "/api/admin/settings/showroom-info" && method === "PATCH") {
		Object.assign(store.settings.showroomInfo, asRecord(body));
		return store.settings.showroomInfo;
	}
	if (pathname === "/api/admin/settings/operating-hours" && method === "PATCH") {
		const payload = asRecord(body);
		if (Array.isArray(payload.days)) {
			store.settings.operatingHours.days = payload.days as PreviewStore["settings"]["operatingHours"]["days"];
		}
		return store.settings.operatingHours;
	}
	if (pathname === "/api/admin/settings/notifications" && method === "PATCH") {
		const payload = asRecord(body);
		if (Array.isArray(payload.rules)) {
			store.settings.notifications.rules = payload.rules as PreviewStore["settings"]["notifications"]["rules"];
		}
		return store.settings.notifications;
	}
	if (pathname === "/api/admin/settings/regional-preferences" && method === "PATCH") {
		Object.assign(store.settings.regionalPreferences, asRecord(body));
		return store.settings.regionalPreferences;
	}
	if (pathname === "/api/admin/settings/vehicle-filters") {
		if (method === "GET") return JSON.parse(JSON.stringify(store.vehicleFilters));
		if (method === "PUT") {
			store.vehicleFilters = {
				...(asRecord(body) as unknown as PreviewStore["vehicleFilters"]),
				updatedAt: nowIso(),
			};
			return store.vehicleFilters;
		}
	}
	if (pathname === "/api/admin/settings/form-options") {
		if (method === "GET") return JSON.parse(JSON.stringify(store.formOptions));
		if (method === "PUT") {
			store.formOptions = {
				...(asRecord(body) as unknown as PreviewStore["formOptions"]),
				updatedAt: nowIso() as unknown as undefined,
			};
			return store.formOptions;
		}
	}

	throw new ApiError(`Preview endpoint not mocked: ${method} ${pathname}`, 404, "PREVIEW_NOT_FOUND");
}
