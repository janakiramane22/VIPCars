import { CARS } from "../../data/cars.js";
import { getAvailableVehicles, getVehicleById } from "../../services/vehicleService.js";

export const GALLERY_VIEW_SLOTS = [
  { viewType: "Front", label: "Front", labelTa: "முன்பக்கம்" },
  { viewType: "Rear", label: "Rear", labelTa: "பின்பக்கம்" },
  { viewType: "Left Side", label: "Left Side", labelTa: "இடது பக்கம்" },
  { viewType: "Right Side", label: "Right Side", labelTa: "வலது பக்கம்" },
  { viewType: "Interior", label: "Interior", labelTa: "உட்புறம்" },
  { viewType: "Dashboard", label: "Dashboard", labelTa: "டாஷ்போர்டு" },
  { viewType: "Boot", label: "Boot", labelTa: "பூட்" },
  { viewType: "Engine", label: "Engine", labelTa: "இன்ஜின்" },
];

export function resolveCarPhotos(car) {
  if (!car) return [];

  if (Array.isArray(car.gallery) && car.gallery.length > 0) {
    const validGallery = car.gallery.filter((photo) => Boolean(photo && photo.src));
    if (validGallery.length > 0) {
      return validGallery;
    }
  }

  if (car.image) {
    const altParts = [car.year, car.brand, car.model, car.variant].filter(Boolean).join(" ");
    return [
      {
        id: `${car.id}-front`,
        src: car.image,
        label: "Front",
        labelTa: "முன்பக்கம்",
        viewType: "Front",
        alt: `${altParts || "Vehicle"} — Front`,
      },
    ];
  }

  return [];
}

export function getEmptyGallerySlots(photos) {
  const present = new Set(photos.map((photo) => photo.viewType));
  return GALLERY_VIEW_SLOTS.filter((slot) => !present.has(slot.viewType));
}

export function findCarById(id, carsList = CARS) {
  return getVehicleById(id, carsList);
}

export function getSimilarCars(currentCar, carsList = getAvailableVehicles()) {
  if (!currentCar) return [];

  const others = carsList.filter(
    (car) => car.id !== currentCar.id && car.status === "Available"
  );
  const matched = others.filter(
    (car) => car.bodyType === currentCar.bodyType || car.fuel === currentCar.fuel
  );

  const combined =
    matched.length >= 3
      ? matched
      : [...matched, ...others.filter((car) => !matched.includes(car))];

  return combined.slice(0, 3);
}
