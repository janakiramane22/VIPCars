export const INELIGIBLE_CATEGORY = "Commercial / Goods / 2-Wheeler";

export const CATEGORY_OPTIONS = [
  {
    value: "Passenger Car (Hatchback / Sedan / SUV)",
    label: "Passenger Car (Hatchback / Sedan / SUV)",
  },
  {
    value: "Luxury Car",
    label: "Luxury Car",
  },
  {
    value: INELIGIBLE_CATEGORY,
    label: INELIGIBLE_CATEGORY,
  },
];

export const FUEL_OPTIONS = [
  { value: "Petrol", label: "Petrol" },
  { value: "Diesel", label: "Diesel" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "CNG", label: "CNG" },
  { value: "Electric", label: "Electric" },
];

export const TRANSMISSION_OPTIONS = [
  { value: "Manual", label: "Manual" },
  { value: "Automatic", label: "Automatic" },
];

export const CONDITION_OPTIONS = [
  { value: "Excellent", label: "Excellent — well maintained, no major issues" },
  { value: "Good", label: "Good — normal wear for age" },
  { value: "Fair", label: "Fair — minor body or mechanical work needed" },
  { value: "Needs Repair", label: "Needs Repair" },
];

export const CONTACT_METHOD_OPTIONS = [
  { value: "WhatsApp", label: "WhatsApp" },
  { value: "Phone Call", label: "Phone Call" },
];

export const INITIAL_FORM = Object.freeze({
  intent: "Sell",
  category: "Passenger Car (Hatchback / Sedan / SUV)",
  brand: "",
  model: "",
  variant: "",
  year: "",
  km: "",
  fuel: "",
  transmission: "",
  condition: "Good",
  expectedPrice: "",
  selectedVehicleId: "",
  interestedBrand: "",
  interestedModel: "",
  preferredBudget: "",
  city: "Coimbatore",
  ownerName: "",
  phone: "",
  contactMethod: "WhatsApp",
  notes: "",
});

export function createInitialForm(intent = "Sell") {
  return {
    ...INITIAL_FORM,
    intent: intent === "Exchange" ? "Exchange" : "Sell",
  };
}
