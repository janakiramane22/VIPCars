// src/features/finance/financeHelpers.js

// Amount inputs explicitly use lakh units.
// Unlike the original designer parser, this implementation
// does not guess whether an entered amount is rupees or lakhs.
// Employment and income details are optional and are not
// transmitted in the WhatsApp message.

export function createInitialForm() {
  return {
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
  };
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function parseLakhs(value) {
  const text = String(value ?? "").trim();

  if (text === "") {
    return null;
  }

  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) {
    return NaN;
  }

  const amount = Number(text);

  return Number.isFinite(amount) ? amount : NaN;
}

export function calculateEMI(
  vehiclePrice,
  downPayment,
  interestRate,
  tenureMonths
) {
  const price = parseLakhs(vehiclePrice);
  const down = parseLakhs(downPayment) ?? 0;
  const rate = Number(interestRate);
  const months = Number(tenureMonths);

  if (
    price === null ||
    !Number.isFinite(price) ||
    !Number.isFinite(down) ||
    !Number.isFinite(rate) ||
    !Number.isInteger(months) ||
    price <= 0 ||
    down < 0 ||
    down > price ||
    rate < 0 ||
    months <= 0
  ) {
    return null;
  }

  const loanAmount = Math.round(
    (price - down) * 100000
  );

  if (
    loanAmount <= 0 ||
    !Number.isSafeInteger(loanAmount)
  ) {
    return null;
  }

  const monthlyRate = rate / 100 / 12;

  let monthlyEmi;

  if (monthlyRate === 0) {
    monthlyEmi = loanAmount / months;
  } else {
    const factor = Math.pow(
      1 + monthlyRate,
      months
    );

    monthlyEmi =
      (loanAmount * monthlyRate * factor) /
      (factor - 1);
  }

  const totalPayable = monthlyEmi * months;

  if (
    !Number.isFinite(monthlyEmi) ||
    !Number.isFinite(totalPayable)
  ) {
    return null;
  }

  return {
    loanAmount,
    monthlyEmi: Math.round(monthlyEmi),
    totalInterest: Math.round(
      totalPayable - loanAmount
    ),
    totalPayable: Math.round(totalPayable),
    interestRate: rate,
  };
}

export function validateFinanceForm(
  form,
  availableCars,
  isIndianMobile
) {
  const errors = {};

  if (!form.customerName.trim()) {
    errors.customerName =
      "Customer name is required.";
  }

  if (!isIndianMobile(form.phone)) {
    errors.phone =
      "Enter a valid 10-digit Indian mobile number.";
  }

  if (
    form.selectedCarId &&
    !availableCars.some(
      (car) =>
        car.id === form.selectedCarId &&
        car.status === "Available"
    )
  ) {
    errors.selectedCarId =
      "Select an available vehicle or leave this field blank.";
  }

  const price = parseLakhs(form.vehiclePrice);
  const down = parseLakhs(form.downPayment);

  if (
    price !== null &&
    (!Number.isFinite(price) ||
      price <= 0 ||
      !Number.isSafeInteger(Math.round(price * 100000)))
  ) {
    errors.vehiclePrice =
      "Enter a valid positive vehicle price in lakh.";
  }

  if (
    down !== null &&
    (!Number.isFinite(down) ||
      down < 0 ||
      !Number.isSafeInteger(Math.round(down * 100000)))
  ) {
    errors.downPayment =
      "Enter a valid non-negative down payment.";
  }

  if (
    Number.isFinite(price) &&
    Number.isFinite(down) &&
    down > price
  ) {
    errors.downPayment =
      "Down payment cannot exceed the vehicle price.";
  }

  if (
    !["24", "36", "48", "60"].includes(
      String(form.tenureMonths)
    )
  ) {
    errors.tenureMonths =
      "Select a valid loan tenure.";
  }

  if (
    !["9.5", "11.5", "13.5", "15"].includes(
      String(form.interestRate)
    )
  ) {
    errors.interestRate =
      "Select a valid illustrative interest rate.";
  }

  return errors;
}

export function buildFinanceMessage(
  form,
  selectedCar,
  emi,
  normalizeIndianMobile
) {
  const lines = [
    "Hello VIP CARS,",
    "",
    "I would like finance assistance for a used car.",
    "",
    "FINANCE ENQUIRY",
    "",
    `Customer Name: ${form.customerName.trim()}`,
    `Mobile Number: ${normalizeIndianMobile(form.phone) || ""}`,
  ];

  if (selectedCar) {
    lines.push(
      `Vehicle ID: ${selectedCar.id}`,
      `Interested Vehicle: ${[
        selectedCar.year,
        selectedCar.brand,
        selectedCar.model,
        selectedCar.variant,
      ]
        .filter(Boolean)
        .join(" ")}`
    );
  } else {
    lines.push("Vehicle: General finance enquiry");
  }

  if (form.vehiclePrice.trim()) {
    lines.push(
      `Vehicle Price: ₹${form.vehiclePrice} lakh`
    );
  }

  if (form.downPayment.trim()) {
    lines.push(
      `Down Payment: ₹${form.downPayment} lakh`
    );
  }

  lines.push(
    `Preferred Loan Tenure: ${form.tenureMonths} months`,
    `Illustrative Interest Rate: ${form.interestRate}% p.a.`
  );

  if (emi) {
    lines.push(
      `Estimated Loan Amount: ${formatCurrency(emi.loanAmount)}`,
      `Estimated Monthly EMI: ${formatCurrency(emi.monthlyEmi)}`,
      "EMI figures are illustrative estimates only."
    );
  }

  if (form.message.trim()) {
    lines.push(
      `Additional Message: ${form.message.trim()}`
    );
  }

  lines.push(
    "",
    "Please guide me regarding finance options and eligibility.",
    "",
    "Thank you."
  );

  return lines.join("\n");
}