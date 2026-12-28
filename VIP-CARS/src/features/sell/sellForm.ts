export type FormState = {
  category: string;
  brand: string;
  model: string;
  variant: string;
  year: string;
  km: string;
  fuel: string;
  transmission: string;
  condition: string;
  conditionDisclosure: string;
  expectedPrice: string;

  city: string;
  ownerName: string;
  phone: string;
  contactMethod: "WhatsApp" | "Phone Call";
  notes: string;
  consentAccepted: boolean;
};

export type FormErrors = Partial<
  Record<"brand" | "model" | "year" | "km" | "condition" | "ownerName" | "phone" | "consentAccepted", string>
>;

export const CONSENT_VERSION = "1.0" as const;

export function getConsentText(): string {
  return "I agree to share my personal and vehicle information with VIP CARS so the team can contact me regarding my Sell request. I confirm that the information provided is accurate.";
}

export const INITIAL_FORM: FormState = {
  category: "Passenger Car (Hatchback / Sedan / SUV)",
  brand: "",
  model: "",
  variant: "",
  year: "",
  km: "",
  fuel: "",
  transmission: "",
  condition: "Good",
  conditionDisclosure: "",
  expectedPrice: "",
  city: "Coimbatore",
  ownerName: "",
  phone: "",
  contactMethod: "WhatsApp",
  notes: "",
  consentAccepted: false,
};
