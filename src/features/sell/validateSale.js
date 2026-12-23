import { CARS } from "../../data/cars.js";
import { getVehicleById } from "../../services/vehicleService.js";
import { isIndianMobile } from "../../utils/contact.js";
import { CONDITION_OPTIONS, INELIGIBLE_CATEGORY } from "./sellForm.js";

const VALID_CONDITIONS = new Set(CONDITION_OPTIONS.map((opt) => opt.value));

export function validateSale(form, { carsList = CARS } = {}) {
  const next = {};

  if (form.category === INELIGIBLE_CATEGORY) {
    next.category =
      "VIP CARS evaluates private passenger cars only. Please call 91506 14445 for assistance.";
  }

  if (!form.brand.trim()) {
    next.brand = "Car brand is required.";
  }

  if (!form.model.trim()) {
    next.model = "Model is required.";
  }

  const yearStr = String(form.year ?? "").trim();
  const yearNum = Number(yearStr);
  if (
    !yearStr ||
    !/^\d+$/.test(yearStr) ||
    !Number.isFinite(yearNum) ||
    !Number.isInteger(yearNum) ||
    yearNum < 2000 ||
    yearNum > 2026
  ) {
    next.year = "Enter a valid year between 2000 and 2026.";
  }

  const kmStr = String(form.km ?? "").trim();
  const kmNum = Number(kmStr);
  if (!kmStr) {
    next.km = "Kilometres driven is required.";
  } else if (!/^\d+$/.test(kmStr) || !Number.isFinite(kmNum) || kmNum < 0) {
    next.km = "Enter a valid non-negative whole number for kilometres.";
  }

  if (!form.condition.trim() || !VALID_CONDITIONS.has(form.condition)) {
    next.condition = "Vehicle condition is required.";
  }

  if (form.intent === "Exchange" && form.selectedVehicleId) {
    const selectedCar = getVehicleById(form.selectedVehicleId, carsList);
    if (!selectedCar) {
      next.selectedVehicleId =
        "Selected vehicle is not in our current listings. Please choose an available car or leave this blank.";
    } else if (selectedCar.status === "Sold") {
      next.selectedVehicleId =
        "This vehicle is sold. Please choose an available vehicle or leave this blank.";
    } else if (selectedCar.status === "Reserved") {
      next.selectedVehicleId =
        "This vehicle is currently reserved. Please choose an available vehicle or leave this blank.";
    } else if (selectedCar.status !== "Available") {
      next.selectedVehicleId =
        "Selected vehicle availability is unconfirmed. Please choose an available vehicle or leave this blank.";
    }
  }

  if (!form.ownerName.trim()) {
    next.ownerName = "Customer name is required.";
  }

  if (!isIndianMobile(form.phone)) {
    next.phone = "Enter a valid 10-digit mobile number.";
  }

  return next;
}
