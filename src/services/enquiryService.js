import { CARS } from "../data/cars.js";
import { buildSellEnquiryMessage } from "../features/sell/buildSellEnquiryMessage.js";
import { validateSale } from "../features/sell/validateSale.js";
import { API_ERROR_CODES, createApiError } from "../utils/apiErrors.js";
import { whatsappLink } from "../utils/contact.js";
import { apiClient } from "./apiClient.js";
import { getVehicleById } from "./vehicleService.js";

/**
 * Validates and prepares a Sell or Exchange enquiry for manual WhatsApp handoff.
 * Does not create fake enquiry IDs or claim dealership receipt.
 */
export function prepareSellEnquiry(form, { photos = [], carsList = CARS } = {}) {
  const errors = validateSale(form, { carsList });
  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      data: null,
      error: createApiError(
        API_ERROR_CODES.VALIDATION_ERROR,
        "Please check your entered information.",
        errors
      ),
    };
  }

  const selectedCar =
    form.intent === "Exchange" && form.selectedVehicleId
      ? getVehicleById(form.selectedVehicleId, carsList)
      : null;

  const message = buildSellEnquiryMessage(form, {
    photos,
    selectedCar,
  });

  return {
    ok: true,
    data: {
      intent: form.intent,
      selectedCar,
      photoCount: Array.isArray(photos) ? photos.length : 0,
      whatsappMessage: message,
      whatsappUrl: whatsappLink(message),
    },
    error: null,
  };
}

/**
 * Future backend submission interface for Sell/Exchange enquiries.
 * Day 12: Validates locally and returns BACKEND_NOT_CONNECTED via apiClient.
 */
export function submitSellEnquiry(form, { photos = [], carsList = CARS, signal = null } = {}) {
  const prepared = prepareSellEnquiry(form, { photos, carsList });
  if (!prepared.ok) {
    return prepared;
  }

  return apiClient.post(
    "/api/enquiries/sell",
    {
      intent: form.intent,
      brand: form.brand,
      model: form.model,
      year: form.year,
      km: form.km,
      condition: form.condition,
      selectedVehicleId: form.intent === "Exchange" ? form.selectedVehicleId || null : null,
      ownerName: form.ownerName,
      phone: form.phone,
    },
    { signal }
  );
}
