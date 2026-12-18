import assert from "node:assert/strict";
import test from "node:test";
import { buildSellEnquiryMessage } from "./buildSellEnquiryMessage.js";
import {
  buildEnquiryOverview,
  getNextStepGuidance,
  hasPopulatedEnquiry,
} from "./nextStepsHelpers.js";
import { createInitialForm } from "./sellForm.js";
import { validateSale } from "./validateSale.js";

function validSellForm(overrides = {}) {
  return {
    ...createInitialForm("Sell"),
    brand: "Tata",
    model: "Nexon",
    variant: "Creative+",
    year: "2024",
    km: "18400",
    condition: "Good",
    ownerName: "Arun Kumar",
    phone: "9876543210",
    ...overrides,
  };
}

test("Sell overview includes vehicle, contact method, photo count, and excludes Exchange fields", () => {
  const form = validSellForm({
    intent: "Sell",
    selectedVehicleId: "VIP-CRE-GRY-01",
    interestedBrand: "Hyundai",
    preferredBudget: "12 lakh",
  });
  const overview = buildEnquiryOverview(form, {
    selectedCar: { id: "VIP-CRE-GRY-01", year: 2023, brand: "Hyundai", model: "Creta", priceDisplay: "₹13.85 lakh" },
    photoCount: 3,
  });

  assert.equal(overview.enquiryType, "Sell My Car");
  assert.equal(overview.year, "2024");
  assert.equal(overview.brand, "Tata");
  assert.equal(overview.model, "Nexon");
  assert.equal(overview.variant, "Creative+");
  assert.equal(overview.contactMethod, "WhatsApp");
  assert.equal(overview.photoCount, 3);
  assert.equal(overview.exchange, null);
  assert.equal("referenceId" in overview, false);
  assert.equal("status" in overview, false);
});

test("Exchange overview includes replacement vehicle details and handles missing optional fields", () => {
  const form = validSellForm({
    intent: "Exchange",
    variant: "",
    interestedBrand: "Hyundai",
    interestedModel: "Creta",
    preferredBudget: "",
  });
  const overview = buildEnquiryOverview(form, {
    selectedCar: {
      id: "VIP-CRE-GRY-01",
      year: 2023,
      brand: "Hyundai",
      model: "Creta",
      priceDisplay: "₹13.85 lakh",
    },
    photoCount: 0,
  });

  assert.equal(overview.enquiryType, "Exchange Car");
  assert.equal(overview.variant, null);
  assert.equal(overview.photoCount, 0);
  assert.ok(overview.exchange);
  assert.ok(overview.exchange.selectedVehicle.includes("VIP-CRE-GRY-01"));
  assert.equal(overview.exchange.interestedBrandModel, "Hyundai Creta");
  assert.equal(overview.exchange.preferredBudget, null);
});

test("getNextStepGuidance adapts for photo count and Exchange mode without fake submission claims", () => {
  const sellNoPhotos = getNextStepGuidance({ isExchange: false, photoCount: 0 });
  assert.equal(sellNoPhotos.length, 4);
  assert.ok(sellNoPhotos[2].includes("Optionally attach"));

  const exchangeWithPhotos = getNextStepGuidance({ isExchange: true, photoCount: 2 });
  assert.equal(exchangeWithPhotos.length, 4);
  assert.ok(exchangeWithPhotos[2].includes("2 selected vehicle photographs"));
  assert.ok(exchangeWithPhotos[3].includes("replacement vehicles"));

  const combined = [...sellNoPhotos, ...exchangeWithPhotos].join(" ").toLowerCase();
  assert.ok(!combined.includes("submitted successfully"));
  assert.ok(!combined.includes("reference number"));
});

test("edited values regenerate WhatsApp message and invalid current data is blocked", () => {
  const initial = validSellForm();
  assert.deepEqual(validateSale(initial), {});
  const msg1 = buildSellEnquiryMessage(initial, { photoCount: 1 });
  assert.ok(msg1.includes("Model: Nexon"));

  const edited = { ...initial, model: "Harrier", ownerName: "கார்த்திக்" };
  const msg2 = buildSellEnquiryMessage(edited, { photoCount: 1 });
  assert.ok(msg2.includes("Model: Harrier"));
  assert.ok(msg2.includes("Customer Name: கார்த்திக்"));
  assert.ok(!msg2.includes("blob:"));

  const invalidEdited = { ...edited, phone: "123" };
  assert.ok(validateSale(invalidEdited).phone);
});

test("hasPopulatedEnquiry detects user-entered data or photos vs fresh initial form", () => {
  const fresh = createInitialForm("Sell");
  assert.equal(hasPopulatedEnquiry(fresh, 0), false);
  assert.equal(hasPopulatedEnquiry(fresh, 1), true);
  assert.equal(hasPopulatedEnquiry({ ...fresh, brand: "Tata" }, 0), true);
});
