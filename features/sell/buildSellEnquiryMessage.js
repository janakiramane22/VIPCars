import { normalizeIndianMobile } from "../../utils/contact.js";

export function buildSellEnquiryMessage(form, { selectedCar = null, photoCount = 0 } = {}) {
  const isExchange = form.intent === "Exchange";
  const normalizedPhone = normalizeIndianMobile(form.phone) || form.phone.trim();

  const lines = [
    "Hello VIP CARS,",
    "",
    isExchange
      ? "I would like to enquire about exchanging my car."
      : "I would like to enquire about selling my car.",
    "",
    `Enquiry Type: ${isExchange ? "Exchange Car" : "Sell My Car"}`,
    `Vehicle Category: ${form.category}`,
    `Brand: ${form.brand.trim()}`,
    `Model: ${form.model.trim()}`,
    form.variant.trim() ? `Variant: ${form.variant.trim()}` : null,
    `Manufacturing Year: ${String(form.year).trim()}`,
    `Kilometres Driven: ${Number(form.km).toLocaleString("en-IN")} km`,
    form.fuel ? `Fuel Type: ${form.fuel}` : null,
    form.transmission ? `Transmission: ${form.transmission}` : null,
    `Vehicle Condition: ${form.condition}`,
    form.expectedPrice.trim()
      ? `${isExchange ? "Expected Value" : "Expected Price"}: ${form.expectedPrice.trim()}`
      : null,
  ];

  if (isExchange) {
    lines.push("");
    if (selectedCar) {
      lines.push(
        `Selected VIP CARS Vehicle: ${selectedCar.year} ${selectedCar.brand} ${selectedCar.model} (${selectedCar.priceDisplay})`
      );
      lines.push(`Selected Vehicle ID: ${selectedCar.id}`);
    }
    if (form.interestedBrand.trim()) {
      lines.push(`Interested Brand: ${form.interestedBrand.trim()}`);
    }
    if (form.interestedModel.trim()) {
      lines.push(`Interested Model: ${form.interestedModel.trim()}`);
    }
    if (form.preferredBudget.trim()) {
      lines.push(`Preferred Budget: ${form.preferredBudget.trim()}`);
    }
    if (
      !selectedCar &&
      !form.interestedBrand.trim() &&
      !form.interestedModel.trim() &&
      !form.preferredBudget.trim()
    ) {
      lines.push("Replacement Preference: Open to suggestions");
    }
  }

  lines.push(
    "",
    `Customer Name: ${form.ownerName.trim()}`,
    `Mobile Number: ${normalizedPhone}`,
    `Preferred Contact Method: ${form.contactMethod}`,
    form.city.trim() ? `City: ${form.city.trim()}` : null,
    form.notes.trim() ? `Additional Message: ${form.notes.trim()}` : null
  );

  if (photoCount > 0) {
    lines.push(
      "",
      `Photos ready to attach manually in WhatsApp: ${photoCount}`
    );
  }

  lines.push("", "Thank you.");

  return lines.filter((line) => line !== null).join("\n");
}
