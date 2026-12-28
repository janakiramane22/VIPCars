import { isPublicApiConfigured, PUBLIC_API_BASE_URL } from "../../services/publicVehicleApi";

export const FINANCE_CONSENT_VERSION = "1.0" as const;

export function getFinanceConsentText(): string {
  return "I agree to share my personal and finance enquiry details with VIP CARS so the team can review my request and contact me by phone or WhatsApp.";
}

export type FinanceEnquiryPayload = {
  customerName: string;
  phone: string;
  selectedCarId: string;
  carLabel: string;
  vehiclePrice: string;
  downPayment: string;
  tenureMonths: string;
  interestRate: string;
  estimatedEmi: number | null;
  employmentType: string;
  incomeRange: string;
  message: string;
  consent: {
    accepted: boolean;
    consentType: "finance_enquiry";
    consentVersion: typeof FINANCE_CONSENT_VERSION;
    consentText: string;
  };
};

export type FinanceEnquiryResponse = {
  enquiryId: string;
  status: string;
  submittedAt: string;
};

export async function submitFinanceEnquiry(
  payload: FinanceEnquiryPayload,
): Promise<FinanceEnquiryResponse> {
  if (!isPublicApiConfigured) {
    throw new Error(
      "Unable to submit your finance enquiry right now. Please try again or call our showroom directly.",
    );
  }
  const endpoint = `${PUBLIC_API_BASE_URL}/api/public/finance-enquiries`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok) {
    if (contentType.includes("application/json")) {
      const errBody = (await response.json()) as { message?: string };
      if (errBody.message) {
        throw new Error(errBody.message);
      }
    }
    throw new Error(
      "Unable to submit your finance enquiry right now. Please try again or call our showroom directly.",
    );
  }

  if (!contentType.includes("application/json")) {
    throw new Error(
      "Finance enquiry service returned an unexpected response. Please try again later.",
    );
  }

  const data = (await response.json()) as Partial<FinanceEnquiryResponse>;
  if (!data.enquiryId) {
    throw new Error("Enquiry reference ID was not returned by the server.");
  }

  return {
    enquiryId: data.enquiryId,
    status: data.status ?? "Pending Review",
    submittedAt: data.submittedAt ?? new Date().toISOString(),
  };
}
