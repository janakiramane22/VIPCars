import { isPublicApiConfigured, PUBLIC_API_BASE_URL } from "../../services/publicVehicleApi";
import { CONSENT_VERSION, getConsentText, type FormState } from "./sellForm";

export type EnquiryStatus = "Pending";

export type CustomerConsentPayload = {
  accepted: boolean;
  consentType: "sell_request";
  consentVersion: typeof CONSENT_VERSION;
  consentText: string;
};

export type SellEnquiryPayload = {
  type: "Sell";
  status: EnquiryStatus;
  submittedAt: string;
  customer: {
    name: string;
    phone: string;
    contactMethod: FormState["contactMethod"];
    city: string;
    notes: string;
  };
  vehicle: {
    category: FormState["category"];
    year: string;
    brand: string;
    model: string;
    variant: string;
    km: number;
    fuel: string;
    transmission: string;
    condition: string;
    expectedPrice: string;
    photoCount: number;
  };
  conditionDisclosure: string;
  consent: CustomerConsentPayload;
};

export type PhotoUploadStatus = "none" | "pending" | "uploaded" | "partial" | "failed";

export type EnquirySubmissionResponse = {
  enquiryId: string;
  status: EnquiryStatus;
  submittedAt: string;
  uploadToken?: string;
  photoUploadStatus?: PhotoUploadStatus;
  uploadedPhotoCount?: number;
};

export type PhotoUploadResponse = {
  enquiryId: string;
  photoUploadStatus: PhotoUploadStatus;
  uploadedCount: number;
  totalCount: number;
};

export function buildEnquiryPayload(
  form: FormState,
  photoCount: number,
  consentText: string = getConsentText(),
): SellEnquiryPayload {
  return {
    type: "Sell",
    status: "Pending",
    submittedAt: new Date().toISOString(),
    customer: {
      name: form.ownerName.trim(),
      phone: form.phone.trim(),
      contactMethod: form.contactMethod,
      city: form.city.trim(),
      notes: form.notes.trim(),
    },
    vehicle: {
      category: form.category,
      year: form.year.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      variant: form.variant.trim(),
      km: Number(form.km),
      fuel: form.fuel,
      transmission: form.transmission,
      condition: form.condition,
      expectedPrice: form.expectedPrice.trim(),
      photoCount,
    },
    conditionDisclosure: form.conditionDisclosure.trim(),
    consent: {
      accepted: form.consentAccepted === true,
      consentType: "sell_request",
      consentVersion: CONSENT_VERSION,
      consentText,
    },
  };
}

export async function submitSellEnquiry(payload: SellEnquiryPayload): Promise<EnquirySubmissionResponse> {
  if (!isPublicApiConfigured) {
    throw new Error("Enquiry submission service is not connected yet. Please try again later or contact our showroom directly.");
  }
  const endpoint = `${PUBLIC_API_BASE_URL}/api/public/sell-requests`;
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
    throw new Error("Enquiry submission service is not connected yet. Please try again later or contact our showroom directly.");
  }

  if (!contentType.includes("application/json")) {
    throw new Error("Enquiry submission service returned an unexpected response. Please try again later.");
  }

  const data = (await response.json()) as Partial<EnquirySubmissionResponse>;
  if (!data.enquiryId) {
    throw new Error("Enquiry reference ID was not returned by the server.");
  }

  return {
    enquiryId: data.enquiryId,
    status: data.status ?? "Pending",
    submittedAt: data.submittedAt ?? payload.submittedAt,
    uploadToken: data.uploadToken,
    photoUploadStatus: data.photoUploadStatus,
  };
}

export async function uploadSellPhotos(
  enquiryId: string,
  uploadToken: string,
  files: File[],
): Promise<PhotoUploadResponse> {
  if (!isPublicApiConfigured) {
    throw new Error("Unable to upload vehicle photographs right now. Please retry.");
  }
  const formData = new FormData();
  for (const file of files) {
    formData.append("photos", file, file.name);
  }
  const endpoint = `${PUBLIC_API_BASE_URL}/api/public/sell-requests/${encodeURIComponent(enquiryId)}/photos`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "X-Upload-Token": uploadToken },
    body: formData,
  });

  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok) {
    if (contentType.includes("application/json")) {
      const errBody = (await response.json()) as { message?: string };
      if (errBody.message) {
        throw new Error(errBody.message);
      }
    }
    throw new Error("Unable to upload vehicle photographs right now. Please retry.");
  }

  return (await response.json()) as PhotoUploadResponse;
}

export async function reportSellPhotoStatus(
  enquiryId: string,
  uploadToken: string,
  photoUploadStatus: "failed" | "pending",
): Promise<void> {
  if (!isPublicApiConfigured) return;
  const endpoint = `${PUBLIC_API_BASE_URL}/api/public/sell-requests/${encodeURIComponent(enquiryId)}/photo-status`;
  await fetch(endpoint, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "X-Upload-Token": uploadToken,
    },
    body: JSON.stringify({ photoUploadStatus }),
  }).catch(() => {});
}
