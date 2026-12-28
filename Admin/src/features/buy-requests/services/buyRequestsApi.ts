import { apiClient } from "../../../services/apiClient";
import type { BuyEnquiryRecord, BuyRequestStatus } from "../../../types/buyEnquiry";

export const BUY_REQUESTS_ENDPOINTS = {
	list: "/api/admin/buy-enquiries",
	detail: (id: string) => `/api/admin/buy-enquiries/${encodeURIComponent(id)}`,
	updateStatus: (id: string) =>
		`/api/admin/buy-enquiries/${encodeURIComponent(id)}/status`,
	update: (id: string) => `/api/admin/buy-enquiries/${encodeURIComponent(id)}`,
	notes: (id: string) => `/api/admin/buy-enquiries/${encodeURIComponent(id)}/notes`,
};

export function updateBuyRequestStatus(
	id: string,
	status: BuyRequestStatus | string,
): Promise<BuyEnquiryRecord> {
	return apiClient.patch<BuyEnquiryRecord>(BUY_REQUESTS_ENDPOINTS.updateStatus(id), {
		status,
	});
}

export function updateBuyRequest(
	id: string,
	payload: Partial<BuyEnquiryRecord>,
): Promise<BuyEnquiryRecord> {
	return apiClient.patch<BuyEnquiryRecord>(BUY_REQUESTS_ENDPOINTS.update(id), payload);
}
