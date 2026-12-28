import type { CarListing, CarPhoto, CarPhotoViewType } from "../../data/cars";

export const GALLERY_VIEW_SLOTS: ReadonlyArray<{
  viewType: CarPhotoViewType;
  label: string;
}> = [
  { viewType: "Front", label: "Front" },
  { viewType: "Rear", label: "Rear" },
  { viewType: "Left Side", label: "Left Side" },
  { viewType: "Right Side", label: "Right Side" },
  { viewType: "Interior", label: "Interior" },
  { viewType: "Dashboard", label: "Dashboard" },
  { viewType: "Boot", label: "Boot" },
  { viewType: "Engine", label: "Engine" },
];

export function resolveCarPhotos(car: CarListing): CarPhoto[] {
  if (car.gallery && car.gallery.length > 0) {
    return car.gallery.filter((p) => Boolean(p.src));
  }
  if (car.image) {
    return [
      {
        id: `${car.id}-front`,
        src: car.image,
        label: "Front",
        viewType: "Front",
        alt: `${car.year} ${car.brand} ${car.model} ${car.variant} — Front`,
      },
    ];
  }
  return [];
}

export function getEmptyGallerySlots(photos: CarPhoto[]) {
  const present = new Set(photos.map((p) => p.viewType));
  return GALLERY_VIEW_SLOTS.filter((slot) => !present.has(slot.viewType));
}
