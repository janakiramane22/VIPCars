import {
  isPublicApiConfigured,
  PUBLIC_API_BASE_URL,
} from "../../services/publicVehicleApi";

export const BUY_ENQUIRY_CONSENT_VERSION = "1.0" as const;

export function getBuyEnquiryConsentText(): string {
  return "I agree that VIP CARS may contact me regarding this vehicle enquiry.";
}

export type BuyEnquiryPayload = {
  vehicleId: string;
  customerName: string;
  mobileNumber: string;
  customerComment?: string;
  consentAccepted: boolean;
  consentVersion: typeof BUY_ENQUIRY_CONSENT_VERSION;
  source: "WEBSITE";
};

export type BuyEnquiryResponse = {
  id: string;
  status: string;
  submittedAt: string;
};

export async function submitBuyEnquiry(
  payload: BuyEnquiryPayload,
): Promise<BuyEnquiryResponse> {
  if (!isPublicApiConfigured) {
    throw new Error(
      "We couldn't submit your enquiry. Please try again.",
    );
  }

  const endpoint = `${PUBLIC_API_BASE_URL}/api/public/buy-enquiries`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "We couldn't submit your enquiry. Please try again.",
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok) {
    if (contentType.includes("application/json")) {
      const errBody = (await response.json()) as {
        message?: string;
        code?: string;
      };
      if (errBody.message) {
        throw new Error(errBody.message);
      }
    }
    throw new Error(
      "We couldn't submit your enquiry. Please try again.",
    );
  }

  if (!contentType.includes("application/json")) {
    throw new Error(
      "We couldn't submit your enquiry. Please try again.",
    );
  }

  const data = (await response.json()) as Partial<BuyEnquiryResponse> & {
    enquiryId?: string;
  };
  const resolvedId = data.id ?? data.enquiryId;
  if (!resolvedId) {
    throw new Error(
      "We couldn't submit your enquiry. Please try again.",
    );
  }

  return {
    id: resolvedId,
    status: data.status ?? "Pending",
    submittedAt: data.submittedAt ?? new Date().toISOString(),
  };
}
