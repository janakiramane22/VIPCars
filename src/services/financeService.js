import { CARS } from "../data/cars.js";
import {
  buildFinanceWhatsappMessage,
  calculateEmiBreakdown,
  validateFinanceForm,
} from "../features/finance/financeHelpers.js";
import { API_ERROR_CODES, createApiError } from "../utils/apiErrors.js";
import { whatsappLink } from "../utils/contact.js";
import { apiClient } from "./apiClient.js";

/**
 * Validates and prepares a Finance Assistance enquiry for manual WhatsApp handoff.
 * Excludes employmentType and incomeRange from the prepared WhatsApp message by default.
 */
export function prepareFinanceEnquiry(form, { carsList = CARS } = {}) {
  const errors = validateFinanceForm(form, { carsList });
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

  const emiBreakdown = calculateEmiBreakdown({
    vehiclePrice: form.vehiclePrice,
    downPayment: form.downPayment,
    interestRate: form.interestRate,
    tenureMonths: form.tenureMonths,
  });

  const message = buildFinanceWhatsappMessage(form, {
    carsList,
    emiBreakdown,
  });

  return {
    ok: true,
    data: {
      emiBreakdown,
      whatsappMessage: message,
      whatsappUrl: whatsappLink(message),
    },
    error: null,
  };
}

/**
 * Future backend submission interface for Finance enquiries.
 * Day 12: Validates locally and returns BACKEND_NOT_CONNECTED via apiClient.
 */
export function submitFinanceEnquiry(form, { carsList = CARS, signal = null } = {}) {
  const prepared = prepareFinanceEnquiry(form, { carsList });
  if (!prepared.ok) {
    return prepared;
  }

  return apiClient.post(
    "/api/enquiries/finance",
    {
      customerName: form.customerName,
      phone: form.phone,
      selectedCarId: form.selectedCarId || null,
      vehiclePrice: form.vehiclePrice || null,
      downPayment: form.downPayment || null,
      tenureMonths: form.tenureMonths,
      interestRate: form.interestRate,
      message: form.message || "",
    },
    { signal }
  );
}
