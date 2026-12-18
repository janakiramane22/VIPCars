import assert from "node:assert/strict";
import test from "node:test";
import { AVAILABLE_CARS, CARS } from "../../data/cars.js";
import {
  findCarById,
  GALLERY_VIEW_SLOTS,
  getEmptyGallerySlots,
  getSimilarCars,
  resolveCarPhotos,
} from "./galleryHelpers.js";
import { buildEnquiryMessage } from "./useTestDrive.js";

test("findCarById resolves existing Available and Sold vehicles and returns null for invalid ID", () => {
  const nexon = findCarById("VIP-NEX-WHT-01");
  assert.ok(nexon);
  assert.equal(nexon.brand, "Tata");
  assert.equal(nexon.model, "Nexon");

  const soldX1 = findCarById("VIP-X1-WHT-01");
  assert.ok(soldX1);
  assert.equal(soldX1.status, "Sold");

  assert.equal(findCarById("NON-EXISTENT-ID"), null);
  assert.equal(findCarById(""), null);
});

test("gallery resolution handles gallery array, main-image fallback, and no-image fallback", () => {
  const withGallery = {
    id: "TEST-1",
    year: 2024,
    brand: "Test",
    model: "Car",
    variant: "VX",
    image: "/vip/cars/nexon.png",
    gallery: [
      { id: "g1", src: "/img/front.jpg", label: "Front", viewType: "Front" },
      { id: "g2", src: "", label: "Rear", viewType: "Rear" },
      { id: "g3", src: "/img/interior.jpg", label: "Interior", viewType: "Interior" },
    ],
  };
  const resolvedGallery = resolveCarPhotos(withGallery);
  assert.equal(resolvedGallery.length, 2);
  assert.deepEqual(
    resolvedGallery.map((p) => p.viewType),
    ["Front", "Interior"]
  );

  const emptySlots = getEmptyGallerySlots(resolvedGallery);
  assert.equal(emptySlots.length, GALLERY_VIEW_SLOTS.length - 2);
  assert.ok(!emptySlots.some((s) => s.viewType === "Front" || s.viewType === "Interior"));

  // Empty gallery entries fall back to car.image
  const emptyGalleryFallback = resolveCarPhotos({
    ...withGallery,
    gallery: [{ id: "g-bad", src: "", label: "Front", viewType: "Front" }],
  });
  assert.equal(emptyGalleryFallback.length, 1);
  assert.equal(emptyGalleryFallback[0].src, "/vip/cars/nexon.png");

  // No-image fallback
  const noImage = resolveCarPhotos({ id: "VIP-GVT-BLU-01", year: 2023, brand: "Maruti", model: "Grand Vitara" });
  assert.deepEqual(noImage, []);
  assert.equal(getEmptyGallerySlots(noImage).length, 8);
});

test("getSimilarCars excludes current car, prioritizes bodyType/fuel, excludes Sold/Reserved, max 3, no duplicates", () => {
  const nexon = findCarById("VIP-NEX-WHT-01");
  const similar = getSimilarCars(nexon, CARS);
  assert.equal(similar.length, 3);
  assert.ok(!similar.some((c) => c.id === nexon.id));
  assert.ok(similar.every((c) => c.status === "Available"));
  assert.equal(new Set(similar.map((c) => c.id)).size, 3);
  assert.ok(similar.every((c) => c.fuel === nexon.fuel || c.bodyType === nexon.bodyType));

  // Ensure Reserved/Sold are excluded even in synthetic list
  const synthetic = [
    { id: "A1", bodyType: "SUV", fuel: "Petrol", status: "Available" },
    { id: "A2", bodyType: "SUV", fuel: "Petrol", status: "Reserved" },
    { id: "A3", bodyType: "SUV", fuel: "Petrol", status: "Sold" },
    { id: "A4", bodyType: "SUV", fuel: "Petrol", status: "Unknown" },
    { id: "A5", bodyType: "Hatchback", fuel: "Diesel", status: "Available" },
  ];
  const simSynthetic = getSimilarCars(synthetic[0], synthetic);
  assert.deepEqual(
    simSynthetic.map((c) => c.id),
    ["A5"]
  );
  assert.equal(AVAILABLE_CARS.length, 9);
});

test("buildEnquiryMessage builds status-specific WhatsApp messages without undefined values", () => {
  const nexon = findCarById("VIP-NEX-WHT-01");
  const msgDefault = buildEnquiryMessage(nexon);
  assert.ok(msgDefault.includes("Vehicle ID: VIP-NEX-WHT-01"));
  assert.ok(msgDefault.includes("Vehicle: Tata Nexon"));
  assert.ok(msgDefault.includes("Year: 2024"));
  assert.ok(msgDefault.includes("Colour: Pristine White"));
  assert.ok(!msgDefault.includes("Preferred visit time:"));
  assert.ok(!msgDefault.includes("Note:"));
  assert.ok(!msgDefault.includes("undefined"));

  const msgWithOptional = buildEnquiryMessage(nexon, "Sat 11 AM", "Is service history available?");
  assert.ok(msgWithOptional.includes("Preferred visit time: Sat 11 AM"));
  assert.ok(msgWithOptional.includes("Note: Is service history available?"));

  const soldMsg = buildEnquiryMessage(findCarById("VIP-X1-WHT-01"));
  assert.ok(soldMsg.includes("marked Sold"));
  assert.ok(soldMsg.includes("VIP-X1-WHT-01"));

  const reservedMsg = buildEnquiryMessage({
    id: "RES-1",
    brand: "Honda",
    model: "City",
    year: 2022,
    color: "White",
    status: "Reserved",
  });
  assert.ok(reservedMsg.includes("marked Reserved"));

  const unknownMsg = buildEnquiryMessage({
    id: "UNK-1",
    brand: "Honda",
    model: "City",
    year: 2022,
    status: undefined,
  });
  assert.ok(unknownMsg.includes("current availability"));
  assert.ok(!unknownMsg.includes("undefined"));
});
