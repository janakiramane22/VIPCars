import assert from "node:assert/strict";
import test from "node:test";
import { buildSellEnquiryMessage } from "./buildSellEnquiryMessage.js";
import { createInitialForm, INELIGIBLE_CATEGORY } from "./sellForm.js";
import { PHOTO_MAX_BYTES, validatePhotoFiles } from "./useVehiclePhotos.js";
import { validateSale } from "./validateSale.js";

function validBaseForm(overrides = {}) {
  return {
    ...createInitialForm("Sell"),
    brand: "Maruti Suzuki",
    model: "Swift",
    year: "2022",
    km: "24500",
    condition: "Good",
    ownerName: "Karthik Raja",
    phone: "9876543210",
    ...overrides,
  };
}

test("required fields: empty form fails, whitespace-only fails, valid form passes", () => {
  const emptyErrors = validateSale(createInitialForm("Sell"));
  assert.equal(emptyErrors.brand, "Car brand is required.");
  assert.equal(emptyErrors.model, "Model is required.");
  assert.ok(emptyErrors.year);
  assert.equal(emptyErrors.km, "Kilometres driven is required.");
  assert.equal(emptyErrors.ownerName, "Customer name is required.");
  assert.equal(emptyErrors.phone, "Enter a valid 10-digit mobile number.");

  const wsErrors = validateSale(
    validBaseForm({ brand: "   ", model: "  ", ownerName: "   " })
  );
  assert.equal(wsErrors.brand, "Car brand is required.");
  assert.equal(wsErrors.model, "Model is required.");
  assert.equal(wsErrors.ownerName, "Customer name is required.");

  assert.deepEqual(validateSale(validBaseForm()), {});
});

test("manufacturing year: accepts 2000..2026 integers, rejects out-of-range, decimal, non-finite", () => {
  assert.deepEqual(validateSale(validBaseForm({ year: "2000" })), {});
  assert.deepEqual(validateSale(validBaseForm({ year: "2026" })), {});
  assert.ok(validateSale(validBaseForm({ year: "1999" })).year);
  assert.ok(validateSale(validBaseForm({ year: "2027" })).year);
  assert.ok(validateSale(validBaseForm({ year: "2022.5" })).year);
  assert.ok(validateSale(validBaseForm({ year: "NaN" })).year);
});

test("mileage: accepts 0 and positive integers, rejects empty, negative, decimal, non-finite", () => {
  assert.deepEqual(validateSale(validBaseForm({ km: "0" })), {});
  assert.deepEqual(validateSale(validBaseForm({ km: "34000" })), {});
  assert.ok(validateSale(validBaseForm({ km: "" })).km);
  assert.ok(validateSale(validBaseForm({ km: "-100" })).km);
  assert.ok(validateSale(validBaseForm({ km: "1234.5" })).km);
  assert.ok(validateSale(validBaseForm({ km: "abc" })).km);
});

test("mobile number: accepts valid 10-digit, +91, 0-prefix; rejects invalid start, wrong length, alphabetic", () => {
  assert.deepEqual(validateSale(validBaseForm({ phone: "9876543210" })), {});
  assert.deepEqual(validateSale(validBaseForm({ phone: "+91 98765-43210" })), {});
  assert.deepEqual(validateSale(validBaseForm({ phone: "09876543210" })), {});
  assert.ok(validateSale(validBaseForm({ phone: "5876543210" })).phone);
  assert.ok(validateSale(validBaseForm({ phone: "987654321" })).phone);
  assert.ok(validateSale(validBaseForm({ phone: "98765432101" })).phone);
  assert.ok(validateSale(validBaseForm({ phone: "98765abcde" })).phone);
});

test("category eligibility: Passenger and Luxury eligible, Commercial / Goods / 2-Wheeler ineligible", () => {
  assert.deepEqual(
    validateSale(validBaseForm({ category: "Passenger Car (Hatchback / Sedan / SUV)" })),
    {}
  );
  assert.deepEqual(validateSale(validBaseForm({ category: "Luxury Car" })), {});
  assert.ok(validateSale(validBaseForm({ category: INELIGIBLE_CATEGORY })).category);
});

test("exchange preferences: optional vehicle, available ok, sold/reserved/unknown/invalid rejected, hidden in Sell", () => {
  assert.deepEqual(validateSale(validBaseForm({ intent: "Exchange", selectedVehicleId: "" })), {});
  assert.deepEqual(
    validateSale(validBaseForm({ intent: "Exchange", selectedVehicleId: "VIP-NEX-WHT-01" })),
    {}
  );
  assert.ok(
    validateSale(validBaseForm({ intent: "Exchange", selectedVehicleId: "VIP-X1-WHT-01" }))
      .selectedVehicleId
  );

  const syntheticCars = [
    { id: "RES-1", status: "Reserved" },
    { id: "UNK-1", status: undefined },
  ];
  assert.ok(
    validateSale(validBaseForm({ intent: "Exchange", selectedVehicleId: "RES-1" }), {
      carsList: syntheticCars,
    }).selectedVehicleId
  );
  assert.ok(
    validateSale(validBaseForm({ intent: "Exchange", selectedVehicleId: "UNK-1" }), {
      carsList: syntheticCars,
    }).selectedVehicleId
  );
  assert.ok(
    validateSale(validBaseForm({ intent: "Exchange", selectedVehicleId: "MISSING-ID" }))
      .selectedVehicleId
  );

  // Hidden exchange selection does not invalidate Sell mode
  assert.deepEqual(
    validateSale(validBaseForm({ intent: "Sell", selectedVehicleId: "VIP-X1-WHT-01" })),
    {}
  );
});

test("WhatsApp messages: Sell vs Exchange, excludes hidden exchange fields, omits empty, handles Tamil, no blob/undefined", () => {
  const sellForm = validBaseForm({
    intent: "Sell",
    ownerName: "கார்த்திக்",
    phone: "+91 98765 43210",
    selectedVehicleId: "VIP-NEX-WHT-01",
    interestedBrand: "HiddenBrand",
    notes: "",
  });
  const sellMsg = buildSellEnquiryMessage(sellForm, { photoCount: 2 });
  assert.ok(sellMsg.includes("Enquiry Type: Sell My Car"));
  assert.ok(sellMsg.includes("Brand: Maruti Suzuki"));
  assert.ok(sellMsg.includes("Customer Name: கார்த்திக்"));
  assert.ok(sellMsg.includes("Mobile Number: 9876543210"));
  assert.ok(!sellMsg.includes("HiddenBrand"));
  assert.ok(!sellMsg.includes("Additional Message:"));
  assert.ok(!sellMsg.includes("undefined"));
  assert.ok(sellMsg.includes("Photos ready to attach manually in WhatsApp: 2"));
  assert.ok(!sellMsg.includes("blob:"));

  const exchangeForm = validBaseForm({
    intent: "Exchange",
    interestedBrand: "Hyundai",
    interestedModel: "Creta",
    preferredBudget: "₹12 – ₹14 lakh",
  });
  const exchangeMsg = buildSellEnquiryMessage(exchangeForm, {
    selectedCar: { id: "VIP-CRE-GRY-01", year: 2023, brand: "Hyundai", model: "Creta", priceDisplay: "₹13.85 lakh" },
    photoCount: 0,
  });
  assert.ok(exchangeMsg.includes("Enquiry Type: Exchange Car"));
  assert.ok(exchangeMsg.includes("Selected Vehicle ID: VIP-CRE-GRY-01"));
  assert.ok(exchangeMsg.includes("Interested Brand: Hyundai"));
  assert.ok(!exchangeMsg.includes("Photos ready to attach"));
});

test("photo validation: accepts JPG/PNG/WebP up to 10MB and max 6 photos", () => {
  const okJpg = { name: "car.jpg", type: "image/jpeg", size: 1024 };
  const okExactLimit = { name: "exact.webp", type: "image/webp", size: PHOTO_MAX_BYTES };
  const badType = { name: "doc.pdf", type: "application/pdf", size: 1024 };
  const tooBig = { name: "huge.png", type: "image/png", size: PHOTO_MAX_BYTES + 1 };

  const r1 = validatePhotoFiles([okJpg, okExactLimit], 0);
  assert.equal(r1.accepted.length, 2);
  assert.equal(r1.error, null);

  const r2 = validatePhotoFiles([badType], 0);
  assert.equal(r2.accepted.length, 0);
  assert.equal(r2.error?.code, "unsupported");

  const r3 = validatePhotoFiles([tooBig], 0);
  assert.equal(r3.accepted.length, 0);
  assert.equal(r3.error?.code, "oversize");

  const r4 = validatePhotoFiles([okJpg, okExactLimit], 5);
  assert.equal(r4.accepted.length, 1);
  assert.equal(r4.error?.code, "limit");
});
