export function buildEnquiryOverview(form, { selectedCar = null, photoCount = 0 } = {}) {
  if (!form) return null;

  const isExchange = form.intent === "Exchange";

  const overview = {
    enquiryType: isExchange ? "Exchange Car" : "Sell My Car",
    year: String(form.year ?? "").trim(),
    brand: String(form.brand ?? "").trim(),
    model: String(form.model ?? "").trim(),
    variant: String(form.variant ?? "").trim() || null,
    contactMethod: form.contactMethod || "WhatsApp",
    photoCount: Math.max(0, Number(photoCount) || 0),
    exchange: null,
  };

  if (isExchange) {
    const interestedBrandModel = [
      String(form.interestedBrand ?? "").trim(),
      String(form.interestedModel ?? "").trim(),
    ]
      .filter(Boolean)
      .join(" ");

    overview.exchange = {
      selectedVehicle: selectedCar
        ? `${selectedCar.year} ${selectedCar.brand} ${selectedCar.model} (${selectedCar.priceDisplay}, ID: ${selectedCar.id})`
        : null,
      interestedBrandModel: interestedBrandModel || null,
      preferredBudget: String(form.preferredBudget ?? "").trim() || null,
    };
  }

  return overview;
}

export function getNextStepGuidance({ isExchange = false, photoCount = 0 } = {}) {
  const safeCount = Math.max(0, Number(photoCount) || 0);
  const photoStep =
    safeCount > 0
      ? `Manually attach your ${safeCount} selected vehicle ${safeCount === 1 ? "photograph" : "photographs"} in the WhatsApp chat.`
      : "Optionally attach vehicle photographs directly in the WhatsApp chat.";

  const showroomStep = isExchange
    ? "Discuss your current vehicle details, physical inspection requirements, and available replacement vehicles with the showroom."
    : "Discuss your vehicle details and physical inspection requirements with the showroom.";

  return [
    "Open the prepared WhatsApp conversation.",
    "Review the message and press Send in WhatsApp.",
    photoStep,
    showroomStep,
  ];
}

export function hasPopulatedEnquiry(form, photoCount = 0) {
  if (photoCount > 0) return true;
  if (!form) return false;
  return Boolean(
    form.brand.trim() ||
      form.model.trim() ||
      form.variant.trim() ||
      String(form.year).trim() ||
      String(form.km).trim() ||
      form.expectedPrice.trim() ||
      form.selectedVehicleId ||
      form.interestedBrand.trim() ||
      form.interestedModel.trim() ||
      form.preferredBudget.trim() ||
      form.ownerName.trim() ||
      form.phone.trim() ||
      form.notes.trim()
  );
}
