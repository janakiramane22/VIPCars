import { CARS } from "../data/cars.js";

/**
 * Vehicle inventory service backed by static designer data during the
 * frontend-only phase. Returns shallow copies so callers never mutate CARS.
 */
export function getAllVehicles(carsList = CARS) {
  if (!Array.isArray(carsList)) return [];
  return [...carsList];
}

export function getAvailableVehicles(carsList = CARS) {
  if (!Array.isArray(carsList)) return [];
  return carsList.filter((car) => Boolean(car) && car.status === "Available");
}

export function getVehicleById(id, carsList = CARS) {
  if (typeof id !== "string" || !id.trim() || !Array.isArray(carsList)) {
    return null;
  }
  const normalizedId = id.trim();
  return carsList.find((car) => car?.id === normalizedId) ?? null;
}

export function getNewArrivalVehicles(limit = 6, carsList = CARS) {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 6;
  return getAvailableVehicles(carsList)
    .sort((a, b) => String(b.addedAt ?? "").localeCompare(String(a.addedAt ?? "")))
    .slice(0, safeLimit);
}

export function getShowroomVehicles(carsList = CARS) {
  return getAvailableVehicles(carsList).filter((car) => Boolean(car.image));
}
