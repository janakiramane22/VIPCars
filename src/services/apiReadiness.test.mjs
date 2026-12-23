import assert from "node:assert/strict";
import test from "node:test";
import { getApiConfig } from "../config/apiConfig.js";
import { CARS } from "../data/cars.js";
import { createInitialForm } from "../features/sell/sellForm.js";
import { API_ERROR_CODES, createApiError } from "../utils/apiErrors.js";
import { apiClient } from "./apiClient.js";
import {
  forgotPassword,
  getCurrentAccount,
  login,
  logout,
  register,
} from "./authService.js";
import { prepareSellEnquiry, submitSellEnquiry } from "./enquiryService.js";
import { prepareFinanceEnquiry, submitFinanceEnquiry } from "./financeService.js";
import {
  getAllVehicles,
  getAvailableVehicles,
  getVehicleById,
} from "./vehicleService.js";

test("apiConfig defaults to static data, normalizes base URL, and never enables unimplemented transport", () => {
  const defaultCfg = getApiConfig({});
  assert.equal(defaultCfg.apiBaseUrl, "");
  assert.equal(defaultCfg.dataSource, "static");
  assert.equal(defaultCfg.isApiTransportEnabled, false);

  const unsupportedCfg = getApiConfig({
    VITE_API_BASE_URL: "https://example.invalid///",
    VITE_DATA_SOURCE: "live-api",
  });
  assert.equal(unsupportedCfg.apiBaseUrl, "https://example.invalid");
  assert.equal(unsupportedCfg.dataSource, "static");
  assert.equal(unsupportedCfg.isApiTransportEnabled, false);
});

test("vehicleService retrieves vehicles safely without mutating CARS or treating missing status as Available", () => {
  const all = getAllVehicles();
  assert.equal(all.length, CARS.length);
  assert.notEqual(all, CARS);

  all.pop();
  assert.equal(getAllVehicles().length, CARS.length);

  const available = getAvailableVehicles();
  assert.ok(available.every((car) => car.status === "Available"));

  const withMissingStatus = getAvailableVehicles([
    ...CARS,
    { id: "MISSING-STATUS-1", brand: "Test", model: "Car" },
  ]);
  assert.equal(
    withMissingStatus.some((car) => car.id === "MISSING-STATUS-1"),
    false
  );

  const first = CARS[0];
  const found = getVehicleById(first.id);
  assert.ok(found);
  assert.equal(found.id, first.id);
  assert.equal(found.priceLakhs, first.priceLakhs);
  assert.equal(getVehicleById("NON-EXISTENT-ID"), null);
  assert.equal(getVehicleById(""), null);
  assert.equal(getVehicleById(null), null);
});

test("apiClient and apiErrors return safe BACKEND_NOT_CONNECTED results without network requests", () => {
  const res = apiClient.get("/api/vehicles");
  assert.equal(res.ok, false);
  assert.equal(res.data, null);
  assert.equal(res.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);
  assert.equal(res.error.isBackendResponse, false);
  assert.equal(res.meta.backendConnected, false);

  const invalid = apiClient.get("");
  assert.equal(invalid.ok, false);
  assert.equal(invalid.error.code, API_ERROR_CODES.INVALID_REQUEST);

  const controller = new AbortController();
  controller.abort();
  const cancelled = apiClient.get("/api/vehicles", { signal: controller.signal });
  assert.equal(cancelled.ok, false);
  assert.equal(cancelled.error.code, API_ERROR_CODES.REQUEST_CANCELLED);

  const err = createApiError(API_ERROR_CODES.UNAUTHORIZED);
  assert.equal(err.message, "Authentication is required to access this page.");
});

test("enquiryService prepares valid enquiries and keeps submission unavailable", () => {
  const validForm = {
    ...createInitialForm("Sell"),
    brand: "Maruti Suzuki",
    model: "Swift",
    variant: "ZXi",
    year: "2021",
    km: "32000",
    fuel: "Petrol",
    transmission: "Manual",
    condition: "Good",
    expectedPrice: "6.50 lakh",
    ownerName: "Arun",
    phone: "9876543210",
  };

  const prepared = prepareSellEnquiry(validForm);
  assert.equal(prepared.ok, true);
  assert.ok(prepared.data.whatsappUrl.startsWith("https://wa.me/919150614445?text="));

  const submitted = submitSellEnquiry(validForm);
  assert.equal(submitted.ok, false);
  assert.equal(submitted.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);

  const invalidPrepared = prepareSellEnquiry({ ...validForm, ownerName: "" });
  assert.equal(invalidPrepared.ok, false);
  assert.equal(invalidPrepared.error.code, API_ERROR_CODES.VALIDATION_ERROR);
  assert.ok(invalidPrepared.error.fieldErrors.ownerName);
});

test("financeService preserves EMI, excludes sensitive optional fields, and keeps submission unavailable", () => {
  const validFinance = {
    customerName: "Priya",
    phone: "9876543210",
    selectedCarId: "",
    vehiclePrice: "10",
    downPayment: "2",
    interestRate: "11.5",
    tenureMonths: "48",
    employmentType: "Salaried",
    incomeRange: "₹50,000 – ₹1,00,000",
    message: "",
  };

  const prepared = prepareFinanceEnquiry(validFinance);
  assert.equal(prepared.ok, true);
  assert.equal(prepared.data.emiBreakdown.status, "calculated");
  assert.ok(!prepared.data.whatsappMessage.includes("Salaried"));
  assert.ok(!prepared.data.whatsappMessage.includes("₹50,000 – ₹1,00,000"));

  const submitted = submitFinanceEnquiry(validFinance);
  assert.equal(submitted.ok, false);
  assert.equal(submitted.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);
});

test("authService never authenticates, creates accounts, or simulates logout/reset", () => {
  const loginRes = login({ identifier: "admin@vipcars.in", password: "secret" });
  assert.equal(loginRes.ok, false);
  assert.equal(loginRes.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);

  const regRes = register({
    name: "Test User",
    mobile: "9876543210",
    email: "test@example.com",
    password: "secret",
  });
  assert.equal(regRes.ok, false);
  assert.equal(regRes.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);

  const resetRes = forgotPassword({ identifier: "test@example.com" });
  assert.equal(resetRes.ok, false);
  assert.equal(resetRes.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);

  const logoutRes = logout();
  assert.equal(logoutRes.ok, false);
  assert.equal(logoutRes.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);

  const meRes = getCurrentAccount();
  assert.equal(meRes.ok, false);
  assert.equal(meRes.account, null);
  assert.equal(meRes.isAuthenticated, false);
  assert.equal(meRes.error.code, API_ERROR_CODES.BACKEND_NOT_CONNECTED);
});
