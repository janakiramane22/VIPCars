import assert from "node:assert/strict";
import test from "node:test";
import { AVAILABLE_CARS } from "../../data/cars.js";
import {
  filterCars,
  filterGroups,
  modelsFor,
  removeFilterValue,
  setSingleFilter,
  toggleFilter,
} from "./filters.js";

test("empty search returns all available vehicles without mutating AVAILABLE_CARS", () => {
  const before = AVAILABLE_CARS.map((c) => c.id);
  const groups = filterGroups({});
  const result = filterCars("", {}, groups, "newest");
  assert.equal(result.length, AVAILABLE_CARS.length);
  assert.deepEqual(
    AVAILABLE_CARS.map((c) => c.id),
    before
  );
  assert.ok(result.every((car) => car.status === "Available"));
});

test("search is case-insensitive and ignores leading/trailing whitespace", () => {
  const groups = filterGroups({});
  const byBrand = filterCars("  HYUNDAI ", {}, groups, "newest");
  assert.equal(byBrand.length, 2);
  assert.ok(byBrand.every((c) => c.brand === "Hyundai"));

  const byModel = filterCars("nexon", {}, groups, "newest");
  assert.equal(byModel.length, 1);
  assert.equal(byModel[0].id, "VIP-NEX-WHT-01");

  const byFuel = filterCars("HYBRID", {}, groups, "newest");
  assert.equal(byFuel.length, 1);
  assert.equal(byFuel[0].id, "VIP-GVT-BLU-01");

  const byTrans = filterCars("manual", {}, groups, "newest");
  assert.equal(byTrans.length, 3);

  const byYear = filterCars("2024", {}, groups, "newest");
  assert.equal(byYear.length, 2);
});

test("brand, model, fuel, transmission, year, price, and km filters work with AND/OR logic", () => {
  const brandSel = setSingleFilter({}, "brand", "Hyundai");
  const brandRes = filterCars("", brandSel, filterGroups(brandSel));
  assert.equal(brandRes.length, 2);

  const modelSel = setSingleFilter(brandSel, "model", "Creta");
  assert.equal(filterCars("", modelSel, filterGroups(modelSel)).length, 2);

  const fuelOrSel = { fuel: ["Petrol", "Hybrid"] };
  const fuelOrRes = filterCars("", fuelOrSel, filterGroups(fuelOrSel));
  assert.equal(fuelOrRes.length, 6);

  const combinedSel = { fuel: ["Diesel"], transmission: ["Automatic"] };
  const combinedRes = filterCars("", combinedSel, filterGroups(combinedSel));
  assert.equal(combinedRes.length, 2);
  assert.ok(combinedRes.every((c) => c.fuel === "Diesel" && c.transmission === "Automatic"));

  const yearSel = { year: ["2024"] };
  assert.equal(filterCars("", yearSel, filterGroups(yearSel)).length, 2);

  const priceSel = { price: ["Under ₹8 Lakh"] };
  const priceRes = filterCars("", priceSel, filterGroups(priceSel));
  assert.equal(priceRes.length, 1);
  assert.equal(priceRes[0].id, "VIP-SWF-RED-01");

  const kmSel = { km: ["Above 35,000 km"] };
  const kmRes = filterCars("", kmSel, filterGroups(kmSel));
  assert.equal(kmRes.length, 1);
  assert.equal(kmRes[0].id, "VIP-INN-SLV-01");
});

test("incompatible model selection is removed when brand changes", () => {
  let sel = setSingleFilter({}, "brand", "Tata");
  sel = setSingleFilter(sel, "model", "Nexon");
  assert.deepEqual(sel, { brand: ["Tata"], model: ["Nexon"] });

  sel = setSingleFilter(sel, "brand", "Hyundai");
  assert.deepEqual(sel, { brand: ["Hyundai"] });
  assert.deepEqual(modelsFor(["Hyundai"]), ["Creta"]);
});

test("removeFilterValue removes only target value without re-adding in draft/applied", () => {
  let sel = toggleFilter({}, "fuel", "Petrol");
  sel = toggleFilter(sel, "fuel", "Diesel");
  assert.deepEqual(sel.fuel, ["Petrol", "Diesel"]);

  sel = removeFilterValue(sel, "fuel", "Petrol");
  assert.deepEqual(sel.fuel, ["Diesel"]);

  // Removing again is a safe no-op, never re-adds Petrol
  sel = removeFilterValue(sel, "fuel", "Petrol");
  assert.deepEqual(sel.fuel, ["Diesel"]);
});

test("sorting works for newest, price-asc, and price-desc numerically", () => {
  const groups = filterGroups({});
  const newest = filterCars("", {}, groups, "newest");
  assert.equal(newest[0].id, "VIP-NEX-WHT-01");

  const asc = filterCars("", {}, groups, "price-asc");
  assert.equal(asc[0].priceLakhs, 6.45);
  assert.equal(asc[asc.length - 1].priceLakhs, 16.9);

  const desc = filterCars("", {}, groups, "price-desc");
  assert.equal(desc[0].priceLakhs, 16.9);
  assert.equal(desc[desc.length - 1].priceLakhs, 6.45);
});

test("nonmatching filters return an empty collection", () => {
  const sel = { brand: ["Tata"], fuel: ["Hybrid"] };
  const res = filterCars("", sel, filterGroups(sel));
  assert.equal(res.length, 0);
});

test("numeric boundary conditions for price (8, 12, 18 lakh) and km (20000, 35000)", () => {
  const synthetic = [
    { id: "P799", brand: "A", model: "M1", variant: "V", year: 2024, km: 19999, fuel: "Petrol", transmission: "Manual", bodyType: "SUV", priceLakhs: 7.99, addedAt: "2026-01-01" },
    { id: "P800", brand: "A", model: "M2", variant: "V", year: 2023, km: 20000, fuel: "Petrol", transmission: "Manual", bodyType: "SUV", priceLakhs: 8.0, addedAt: "2026-01-02" },
    { id: "P1200", brand: "A", model: "M3", variant: "V", year: 2022, km: 35000, fuel: "Petrol", transmission: "Manual", bodyType: "SUV", priceLakhs: 12.0, addedAt: "2026-01-03" },
    { id: "P1201", brand: "A", model: "M4", variant: "V", year: 2021, km: 35001, fuel: "Petrol", transmission: "Manual", bodyType: "SUV", priceLakhs: 12.01, addedAt: "2026-01-04" },
    { id: "P1800", brand: "A", model: "M5", variant: "V", year: 2020, km: 40000, fuel: "Petrol", transmission: "Manual", bodyType: "SUV", priceLakhs: 18.0, addedAt: "2026-01-05" },
    { id: "P1801", brand: "A", model: "M6", variant: "V", year: 2019, km: 45000, fuel: "Petrol", transmission: "Manual", bodyType: "SUV", priceLakhs: 18.01, addedAt: "2026-01-06" },
  ];

  const groups = filterGroups({}, synthetic);
  assert.deepEqual(
    filterCars("", { price: ["Under ₹8 Lakh"] }, groups, "newest", synthetic).map((c) => c.id),
    ["P799"]
  );
  assert.deepEqual(
    filterCars("", { price: ["₹8 – ₹12 Lakh"] }, groups, "price-asc", synthetic).map((c) => c.id),
    ["P800", "P1200"]
  );
  assert.deepEqual(
    filterCars("", { price: ["₹12 – ₹18 Lakh"] }, groups, "price-asc", synthetic).map((c) => c.id),
    ["P1201", "P1800"]
  );
  assert.deepEqual(
    filterCars("", { price: ["Above ₹18 Lakh"] }, groups, "price-asc", synthetic).map((c) => c.id),
    ["P1801"]
  );

  assert.deepEqual(
    filterCars("", { km: ["Under 20,000 km"] }, groups, "newest", synthetic).map((c) => c.id),
    ["P799"]
  );
  assert.deepEqual(
    filterCars("", { km: ["20,000 – 35,000 km"] }, groups, "price-asc", synthetic).map((c) => c.id),
    ["P800", "P1200"]
  );
  assert.deepEqual(
    filterCars("", { km: ["Above 35,000 km"] }, groups, "price-asc", synthetic).map((c) => c.id),
    ["P1201", "P1800", "P1801"]
  );
});
