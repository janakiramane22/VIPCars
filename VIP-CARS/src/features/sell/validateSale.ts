import type { FormState, FormErrors } from "./sellForm";
import { isIndianMobile } from "../../utils/contact";

export function validateSale(form: FormState): FormErrors {
  const next: FormErrors = {};
  if (!form.brand.trim()) next.brand = "Car brand is required.";
  if (!form.model.trim()) next.model = "Model is required.";

  const yr = Number(form.year);
  if (!form.year.trim() || Number.isNaN(yr) || yr < 2000 || yr > 2026) {
    next.year = "Enter a valid year between 2000 and 2026.";
  }

  const kmNum = Number(form.km);
  if (!form.km.trim() || Number.isNaN(kmNum) || kmNum < 0) {
    next.km = "Kilometres driven is required.";
  }

  if (!form.condition.trim()) {
    next.condition = "Vehicle condition is required.";
  }

  if (!form.ownerName.trim()) next.ownerName = "Customer name is required.";

  if (!isIndianMobile(form.phone)) {
    next.phone = "Enter a valid 10-digit mobile number.";
  }

  if (form.consentAccepted !== true) {
    next.consentAccepted = "Please confirm your consent before reviewing and submitting your request.";
  }

  return next;
}
