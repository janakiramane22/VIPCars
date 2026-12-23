import assert from "node:assert/strict";
import test from "node:test";
import { AVAILABLE_CARS, CARS } from "../../data/cars.js";
import { whatsappLink } from "../../utils/contact.js";
import {
  buildFinanceWhatsappMessage,
  calculateEmiBreakdown,
  createInitialFinanceForm,
  validateFinanceForm,
} from "./financeHelpers.js";

test("initial form defaults are correct and returned objects are independent", () => {
  const first = createInitialFinanceForm();
  const second = createInitialFinanceForm();

  assert.notEqual(first, second);
  assert.deepEqual(first, {
    customerName: "",
    phone: "",
    selectedCarId: "",
    vehiclePrice: "",
    downPayment: "",
    interestRate: "11.5",
    tenureMonths: "48",
    employmentType: "",
    incomeRange: "",
    message: "",
  });

  first.customerName = "Modified";
  assert.equal(second.customerName, "");
});

test("initial form preselects available car and falls back to general for Sold or invalid ID", () => {
  const available = AVAILABLE_CARS[0];
  const sold = CARS.find((c) => c.status === "Sold");

  const withAvailable = createInitialFinanceForm(available.id, CARS);
  assert.equal(withAvailable.selectedCarId, available.id);
  assert.equal(withAvailable.vehiclePrice, String(available.priceLakhs));

  const withSold = createInitialFinanceForm(sold.id, CARS);
  assert.equal(withSold.selectedCarId, "");
  assert.equal(withSold.vehiclePrice, "");

  const withInvalid = createInitialFinanceForm("NON-EXISTENT-CAR", CARS);
  assert.equal(withInvalid.selectedCarId, "");
  assert.equal(withInvalid.vehiclePrice, "");
});

test("customer name and Indian mobile validation accept valid inputs and reject invalid ones", () => {
  const valid = {
    ...createInitialFinanceForm(),
    customerName: "Arun Kumar",
    phone: "+91 91506 14445",
  };
  assert.deepEqual(validateFinanceForm(valid), {});

  const emptyName = { ...valid, customerName: "   " };
  assert.ok(validateFinanceForm(emptyName).customerName);

  const badPhone = { ...valid, phone: "12345abc" };
  assert.ok(validateFinanceForm(badPhone).phone);
});

test("vehicle selection accepts general or Available car and rejects Sold, Reserved, or invalid ID", () => {
  const base = {
    ...createInitialFinanceForm(),
    customerName: "Karthik",
    phone: "9876543210",
  };

  assert.deepEqual(validateFinanceForm(base), {});

  const available = AVAILABLE_CARS[0];
  assert.deepEqual(
    validateFinanceForm({ ...base, selectedCarId: available.id }, { carsList: CARS }),
    {}
  );

  const sold = CARS.find((c) => c.status === "Sold");
  assert.ok(validateFinanceForm({ ...base, selectedCarId: sold.id }, { carsList: CARS }).selectedCarId);

  const mockCars = [
    ...CARS,
    { id: "MOCK-RESERVED-1", status: "Reserved", priceLakhs: 10 },
  ];
  assert.ok(
    validateFinanceForm({ ...base, selectedCarId: "MOCK-RESERVED-1" }, { carsList: mockCars })
      .selectedCarId
  );

  assert.ok(
    validateFinanceForm({ ...base, selectedCarId: "INVALID-ID" }, { carsList: CARS }).selectedCarId
  );
});

test("EMI calculation converts lakhs to rupees and handles zero down payment, equal down payment, and zero interest", () => {
  // 10 lakh - 2 lakh = 8,00,000 INR at 11.5% for 48 months
  const calc = calculateEmiBreakdown({
    vehiclePrice: "10",
    downPayment: "2",
    interestRate: "11.5",
    tenureMonths: "48",
  });
  assert.equal(calc.status, "calculated");
  assert.equal(calc.loanAmount, 800000);
  // Independent check: P=800000, r=0.115/12, n=48 => EMI ≈ 20871
  assert.ok(Math.abs(calc.monthlyEmi - 20871) <= 2);
  assert.ok(Math.abs(calc.totalPayable - 20871 * 48) <= 50);
  assert.equal(calc.totalInterest, calc.totalPayable - calc.loanAmount);

  // Zero down payment
  const zeroDown = calculateEmiBreakdown({
    vehiclePrice: "9.45",
    downPayment: "",
    interestRate: "11.5",
    tenureMonths: "48",
  });
  assert.equal(zeroDown.status, "calculated");
  assert.equal(zeroDown.loanAmount, 945000);

  // Equal price and down payment -> no loan required
  const noLoan = calculateEmiBreakdown({
    vehiclePrice: "9.45",
    downPayment: "9.45",
    interestRate: "11.5",
    tenureMonths: "48",
  });
  assert.equal(noLoan.status, "no-loan");
  assert.equal(noLoan.loanAmount, 0);
  assert.equal(noLoan.monthlyEmi, 0);

  // Zero-interest pure helper support
  const zeroInterest = calculateEmiBreakdown({
    vehiclePrice: "6",
    downPayment: "0",
    interestRate: "0",
    tenureMonths: "24",
  });
  assert.equal(zeroInterest.status, "calculated");
  assert.equal(zeroInterest.loanAmount, 600000);
  assert.equal(zeroInterest.monthlyEmi, 25000);
  assert.equal(zeroInterest.totalInterest, 0);
  assert.equal(zeroInterest.totalPayable, 600000);
});

test("EMI and form validation reject invalid price, negative/excessive down payment, invalid tenure, and invalid rate", () => {
  const base = {
    ...createInitialFinanceForm(),
    customerName: "Priya",
    phone: "9876543210",
  };

  assert.ok(validateFinanceForm({ ...base, vehiclePrice: "-5" }).vehiclePrice);
  assert.ok(validateFinanceForm({ ...base, vehiclePrice: "0" }).vehiclePrice);
  assert.ok(validateFinanceForm({ ...base, vehiclePrice: "abc" }).vehiclePrice);

  assert.ok(validateFinanceForm({ ...base, downPayment: "-1" }).downPayment);
  assert.ok(
    validateFinanceForm({ ...base, vehiclePrice: "8", downPayment: "9" }).downPayment
  );

  assert.ok(validateFinanceForm({ ...base, tenureMonths: "12" }).tenureMonths);
  assert.ok(validateFinanceForm({ ...base, interestRate: "7.5" }).interestRate);

  assert.equal(
    calculateEmiBreakdown({
      vehiclePrice: "8",
      downPayment: "9",
      interestRate: "11.5",
      tenureMonths: "48",
    }).status,
    "invalid"
  );
  assert.equal(
    calculateEmiBreakdown({
      vehiclePrice: "8",
      downPayment: "1",
      interestRate: "11.5",
      tenureMonths: "12",
    }).status,
    "invalid"
  );
});

test("WhatsApp message includes vehicle, omits empty/employment/income fields, preserves Tamil, and has no fake reference ID", () => {
  const car = AVAILABLE_CARS[0];
  const form = {
    ...createInitialFinanceForm(car.id, CARS),
    customerName: "கார்த்திக் (Karthik)",
    phone: "+91 91506 14445",
    downPayment: "2.0",
    employmentType: "Salaried",
    incomeRange: "₹50,000 – ₹1,00,000",
    message: "",
  };
  const emiBreakdown = calculateEmiBreakdown(form);
  const msg = buildFinanceWhatsappMessage(form, { carsList: CARS, emiBreakdown });

  assert.ok(msg.includes(car.id));
  assert.ok(msg.includes(`${car.year} ${car.brand} ${car.model}`));
  assert.ok(msg.includes("கார்த்திக் (Karthik)"));
  assert.ok(msg.includes("9150614445"));
  assert.ok(msg.includes("Illustrative Monthly EMI:"));
  assert.ok(!msg.includes("Salaried"));
  assert.ok(!msg.includes("₹50,000 – ₹1,00,000"));
  assert.ok(!msg.includes("Message:"));
  assert.ok(!msg.includes("undefined"));
  assert.ok(!msg.includes("null"));
  assert.ok(!/\b(ref|reference|reference id|approved|confirmed)\b/i.test(msg));

  const url = whatsappLink(msg);
  assert.ok(url.startsWith("https://wa.me/919150614445?text="));
  assert.equal(decodeURIComponent(url.split("?text=")[1]), msg);
});
