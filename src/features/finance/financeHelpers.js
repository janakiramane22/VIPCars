import { CARS } from "../../data/cars.js";
import { getVehicleById } from "../../services/vehicleService.js";
import { isIndianMobile, normalizeIndianMobile } from "../../utils/contact.js";

export const TENURE_OPTIONS = [
  { value: "24", label: "24 months (2 years)" },
  { value: "36", label: "36 months (3 years)" },
  { value: "48", label: "48 months (4 years)" },
  { value: "60", label: "60 months (5 years)" },
];

export const INTEREST_RATE_OPTIONS = [
  { value: "9.5", label: "9.5% p.a. (Illustrative)" },
  { value: "11.5", label: "11.5% p.a. (Illustrative)" },
  { value: "13.5", label: "13.5% p.a. (Illustrative)" },
  { value: "15.0", label: "15.0% p.a. (Illustrative)" },
];

export const EMPLOYMENT_OPTIONS = [
  { value: "", label: "Prefer not to say / Skip" },
  { value: "Salaried", label: "Salaried" },
  { value: "Self-Employed / Business", label: "Self-Employed / Business" },
  { value: "Other", label: "Other" },
];

export const INCOME_RANGE_OPTIONS = [
  { value: "", label: "Prefer not to say / Skip" },
  { value: "₹25,000 – ₹50,000", label: "₹25,000 – ₹50,000" },
  { value: "₹50,000 – ₹1,00,000", label: "₹50,000 – ₹1,00,000" },
  { value: "Above ₹1,00,000", label: "Above ₹1,00,000" },
];

const VALID_TENURES = new Set(TENURE_OPTIONS.map((opt) => Number(opt.value)));
const VALID_RATES = new Set(INTEREST_RATE_OPTIONS.map((opt) => opt.value));

export function resolveAvailableCar(carId, carsList = CARS) {
  const found = getVehicleById(carId, carsList);
  if (!found || found.status !== "Available") return null;
  return found;
}

export function createInitialFinanceForm(carId = "", carsList = CARS) {
  const initialCar = resolveAvailableCar(carId, carsList);
  return {
    customerName: "",
    phone: "",
    selectedCarId: initialCar ? initialCar.id : "",
    vehiclePrice: initialCar && typeof initialCar.priceLakhs === "number"
      ? String(initialCar.priceLakhs)
      : "",
    downPayment: "",
    interestRate: "11.5",
    tenureMonths: "48",
    employmentType: "",
    incomeRange: "",
    message: "",
  };
}

export function parseLakhInput(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    return { provided: false, valid: true, value: null };
  }
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return { provided: true, valid: false, value: null };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { provided: true, valid: false, value: null };
  }
  return { provided: true, valid: true, value: num };
}

/**
 * Computes illustrative EMI breakdown from lakh-rupee inputs.
 * Supports zero-interest calculations for pure helper completeness.
 */
export function calculateEmiBreakdown({
  vehiclePrice,
  downPayment = "",
  interestRate = "11.5",
  tenureMonths = "48",
}) {
  const parsedPrice = parseLakhInput(vehiclePrice);
  if (!parsedPrice.provided) {
    return { status: "empty" };
  }
  if (!parsedPrice.valid || parsedPrice.value <= 0) {
    return { status: "invalid" };
  }

  const parsedDown = parseLakhInput(downPayment);
  if (!parsedDown.valid || (parsedDown.provided && parsedDown.value < 0)) {
    return { status: "invalid" };
  }

  const priceLakhs = parsedPrice.value;
  const downLakhs = parsedDown.provided ? parsedDown.value : 0;
  if (downLakhs > priceLakhs) {
    return { status: "invalid" };
  }

  const months = Number(tenureMonths);
  if (!Number.isInteger(months) || !VALID_TENURES.has(months)) {
    return { status: "invalid" };
  }

  const rateTrimmed = String(interestRate ?? "").trim();
  const rateNum = Number(rateTrimmed);
  if (
    !rateTrimmed ||
    !Number.isFinite(rateNum) ||
    rateNum < 0 ||
    (rateNum !== 0 && !VALID_RATES.has(rateTrimmed))
  ) {
    return { status: "invalid" };
  }

  if (downLakhs === priceLakhs) {
    return {
      status: "no-loan",
      loanAmount: 0,
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: 0,
      totalCostWithDownPayment: Math.round(downLakhs * 100000),
      interestRate: rateNum,
      tenureMonths: months,
    };
  }

  const loanAmountExact = (priceLakhs - downLakhs) * 100000;
  const monthlyRate = rateNum / 100 / 12;

  let monthlyEmiExact;
  if (rateNum === 0) {
    monthlyEmiExact = loanAmountExact / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEmiExact = (loanAmountExact * monthlyRate * factor) / (factor - 1);
  }

  const totalPayableExact = monthlyEmiExact * months;
  const totalInterestExact = Math.max(0, totalPayableExact - loanAmountExact);
  const downPaymentRupees = downLakhs * 100000;

  const loanAmount = Math.round(loanAmountExact);
  const monthlyEmi = Math.round(monthlyEmiExact);
  const totalPayable = Math.round(totalPayableExact);
  const totalInterest = Math.round(totalInterestExact);
  const totalCostWithDownPayment = Math.round(totalPayableExact + downPaymentRupees);

  if (
    !Number.isFinite(loanAmount) ||
    !Number.isFinite(monthlyEmi) ||
    !Number.isFinite(totalPayable) ||
    !Number.isFinite(totalInterest) ||
    monthlyEmi < 0
  ) {
    return { status: "invalid" };
  }

  return {
    status: "calculated",
    loanAmount,
    monthlyEmi,
    totalInterest,
    totalPayable,
    totalCostWithDownPayment,
    interestRate: rateNum,
    tenureMonths: months,
  };
}

export function validateFinanceForm(form, { carsList = CARS } = {}) {
  const errors = {};

  if (!String(form.customerName ?? "").trim()) {
    errors.customerName = "Customer name is required.";
  }

  if (!isIndianMobile(form.phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }

  if (form.selectedCarId) {
    const car = carsList.find((item) => item.id === form.selectedCarId) ?? null;
    if (!car) {
      errors.selectedCarId =
        "Selected vehicle was not found in our current listings. Please choose an available car or select General finance enquiry.";
    } else if (car.status === "Sold") {
      errors.selectedCarId =
        "This vehicle is marked Sold. Please select an available vehicle or choose General finance enquiry.";
    } else if (car.status === "Reserved") {
      errors.selectedCarId =
        "This vehicle is currently Reserved. Please select an available vehicle or choose General finance enquiry.";
    } else if (car.status !== "Available") {
      errors.selectedCarId =
        "Selected vehicle availability is unconfirmed. Please select an available vehicle or choose General finance enquiry.";
    }
  }

  const parsedPrice = parseLakhInput(form.vehiclePrice);
  if (parsedPrice.provided && (!parsedPrice.valid || parsedPrice.value <= 0)) {
    errors.vehiclePrice = "Enter a valid positive vehicle price in ₹ Lakh (e.g., 9.45).";
  }

  const parsedDown = parseLakhInput(form.downPayment);
  if (parsedDown.provided && (!parsedDown.valid || parsedDown.value < 0)) {
    errors.downPayment = "Enter a valid non-negative down payment in ₹ Lakh (e.g., 2.0).";
  } else if (
    parsedPrice.provided &&
    parsedPrice.valid &&
    parsedPrice.value > 0 &&
    parsedDown.provided &&
    parsedDown.valid &&
    parsedDown.value > parsedPrice.value
  ) {
    errors.downPayment = "Down payment cannot exceed the vehicle price.";
  }

  const months = Number(form.tenureMonths);
  if (!Number.isInteger(months) || !VALID_TENURES.has(months)) {
    errors.tenureMonths = "Select a valid loan tenure (24, 36, 48, or 60 months).";
  }

  const rateTrimmed = String(form.interestRate ?? "").trim();
  if (!VALID_RATES.has(rateTrimmed)) {
    errors.interestRate = "Select a valid illustrative interest rate.";
  }

  return errors;
}

export function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function buildFinanceWhatsappMessage(
  form,
  { carsList = CARS, emiBreakdown = null } = {}
) {
  const selectedCar = resolveAvailableCar(form.selectedCarId, carsList);
  const lines = [
    "Hi VIP CARS, I'd like finance assistance.",
    "Enquiry Type: Finance Assistance",
    `Customer Name: ${String(form.customerName ?? "").trim()}`,
    `Mobile: ${normalizeIndianMobile(form.phone) || String(form.phone ?? "").trim()}`,
  ];

  if (selectedCar) {
    lines.push(
      `Vehicle: ${selectedCar.year} ${selectedCar.brand} ${selectedCar.model} (${selectedCar.id})`
    );
  } else {
    lines.push("Vehicle: General finance enquiry (no specific car selected)");
  }

  const parsedPrice = parseLakhInput(form.vehiclePrice);
  if (parsedPrice.provided && parsedPrice.valid && parsedPrice.value > 0) {
    lines.push(`Vehicle Price: ₹${parsedPrice.value.toFixed(2)} lakh`);
  }

  const parsedDown = parseLakhInput(form.downPayment);
  if (parsedDown.provided && parsedDown.valid && parsedDown.value >= 0) {
    lines.push(`Down Payment: ₹${parsedDown.value.toFixed(2)} lakh`);
  }

  lines.push(`Preferred Tenure: ${form.tenureMonths} months`);
  lines.push(`Illustrative Interest Rate: ${form.interestRate}% p.a. (Illustrative)`);

  if (emiBreakdown?.status === "calculated") {
    lines.push(
      `Illustrative Monthly EMI: ${formatInr(emiBreakdown.monthlyEmi)}/month (Estimate only)`
    );
  } else if (emiBreakdown?.status === "no-loan") {
    lines.push("Illustrative Monthly EMI: ₹0 (Down payment covers full price)");
  }

  const trimmedMsg = String(form.message ?? "").trim();
  if (trimmedMsg) {
    lines.push(`Message: ${trimmedMsg}`);
  }

  return lines.join("\n");
}
