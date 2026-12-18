// src/pages/FinancePage.jsx

// React 19 + JavaScript + React Router + CSS Modules.
// Frontend only. No API integration or additional packages.
// Adapted from the original VIP CARS designer source.
// Assumes existing shared components use named exports.
// Local project integration and browser testing remain unverified.

import { useState, useRef } from "react";
import { Link } from "react-router-dom";

import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Textarea } from "../components/ui/Textarea";

import { AVAILABLE_CARS } from "../data/cars";

import {
  isIndianMobile,
  normalizeIndianMobile,
  whatsappLink,
  PRIMARY_PHONE_HREF,
} from "../utils/contact";

import {
  BENEFITS,
  FINANCE_TERMS,
  PROCESS_STEPS,
  FAQS,
} from "../features/finance/guideContent";

import {
  createInitialForm,
  calculateEMI,
  validateFinanceForm,
  buildFinanceMessage,
  formatCurrency,
} from "../features/finance/financeHelpers";

import styles from "./FinancePage.module.css";

export function FinancePage() {
  const [form, setForm] = useState(createInitialForm);
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState("edit");
  const [openFaq, setOpenFaq] = useState(0);

  const formSectionRef = useRef(null);
  const stageHeadingRef = useRef(null);

  const selectedCar = AVAILABLE_CARS.find(
    (car) => car.id === form.selectedCarId
  );

  const carLabel = selectedCar
    ? `${selectedCar.year} ${selectedCar.brand} ${selectedCar.model}`
    : "General finance enquiry";

  const emi = calculateEMI(
    form.vehiclePrice,
    form.downPayment,
    form.interestRate,
    form.tenureMonths
  );

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
      ...(name === "vehiclePrice"
        ? { downPayment: undefined }
        : {}),
    }));
  };

  const handleSelectCar = (event) => {
    const id = event.target.value;

    const car = AVAILABLE_CARS.find(
      (item) => item.id === id
    );

    setForm((previous) => ({
      ...previous,
      selectedCarId: id,
      vehiclePrice: car ? String(car.priceLakhs) : "",
    }));

    setErrors((previous) => ({
      ...previous,
      selectedCarId: undefined,
      vehiclePrice: undefined,
      downPayment: undefined,
    }));
  };

  const scrollToForm = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    formSectionRef.current?.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "start",
    });
  };

  const changeStage = (nextStage) => {
    setStage(nextStage);

    requestAnimationFrame(() => {
      scrollToForm();
      stageHeadingRef.current?.focus({
        preventScroll: true,
      });
    });
  };

  const handleReview = (event) => {
    event.preventDefault();

    const validationErrors = validateFinanceForm(
      form,
      AVAILABLE_CARS,
      isIndianMobile
    );

    setErrors(validationErrors);

    const invalidFields = Object.keys(validationErrors);

    if (invalidFields.length > 0) {
      requestAnimationFrame(() => {
        document
          .getElementById(`finance-${invalidFields[0]}`)
          ?.focus();
      });

      return;
    }

    changeStage("review");
  };

  const handlePrepareEnquiry = () => {
    const validationErrors = validateFinanceForm(
      form,
      AVAILABLE_CARS,
      isIndianMobile
    );

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      changeStage("edit");
      return;
    }

    changeStage("ready");
  };

  const resetForm = () => {
    if (
      !window.confirm(
        "Start a new enquiry? Your current details will be cleared."
      )
    ) {
      return;
    }

    setForm(createInitialForm());
    setErrors({});
    changeStage("edit");
  };

  const message = buildFinanceMessage(
    form,
    selectedCar,
    emi,
    normalizeIndianMobile
  );

  const whatsappUrl = whatsappLink(message);

  const selectOptions = (values) =>
    values.map((value) => ({
      value,
      label: value,
    }));

  const reviewItems = [
    ["Customer Name", form.customerName],
    ["Mobile Number", normalizeIndianMobile(form.phone)],
    ["Interested Vehicle", carLabel],
    [
      "Vehicle Price",
      form.vehiclePrice
        ? `${form.vehiclePrice} lakh`
        : "Not specified",
    ],
    [
      "Down Payment",
      form.downPayment !== ""
        ? `${form.downPayment} lakh`
        : "Not specified",
    ],
    ["Loan Tenure", `${form.tenureMonths} months`],
    ["Interest Rate", `${form.interestRate}% p.a.`],
    ["Employment Type", form.employmentType || "Not specified"],
    ["Monthly Income", form.incomeRange || "Not specified"],
    ["Additional Message", form.message || "Not specified"],
  ];

  return (
    <div className={styles.page}>
      {/* Breadcrumb */}

      <nav
        className={styles.breadcrumb}
        aria-label="Breadcrumb"
      >
        <ol className={styles.breadcrumbList}>
          <li>
            <Link to="/" className={styles.breadcrumbLink}>
              Home
            </Link>
          </li>

          <li aria-hidden="true">/</li>

          <li aria-current="page">
            Finance Assistance
          </li>
        </ol>
      </nav>

      {/* Finance Hero */}

      <section className={styles.hero}>
        <span className={styles.eyebrow}>
          FINANCE &amp; EMI ASSISTANCE
        </span>

        <h1 className={styles.title}>
          Car loan &amp; EMI guidance for your next used car
        </h1>

        <p className={styles.subtitle}>
          Explore estimated monthly payments, understand key
          finance terms in English and Tamil, and request
          assistance from our Coimbatore team. Loan approval
          and interest rates depend on the finance provider.
        </p>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="primary"
            onClick={scrollToForm}
          >
            Request Loan Assistance
          </Button>

          <Button
            href={PRIMARY_PHONE_HREF}
            variant="secondary"
          >
            Call
          </Button>
        </div>
      </section>

      {/* Finance Benefits */}

      <section
        className={styles.sectionBlock}
        aria-labelledby="finance-benefits"
      >
        <h2
          id="finance-benefits"
          className={styles.blockTitle}
        >
          How VIP CARS helps
        </h2>

        <div className={styles.benefitsGrid}>
          {BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className={styles.infoCard}
            >
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Finance Terms */}

      <section
        className={styles.sectionBlock}
        aria-labelledby="finance-terms"
      >
        <h2
          id="finance-terms"
          className={styles.blockTitle}
        >
          Understanding EMI &amp; key terms
          (English &amp; Tanglish)
        </h2>

        <div className={styles.termsGrid}>
          {FINANCE_TERMS.map((term) => (
            <article
              key={term.title}
              className={styles.termCard}
            >
              <h3>{term.title}</h3>
              <p>{term.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Documents and Finance Process */}

      <section className={styles.twoCol}>
        <article className={styles.panel}>
          <h2 className={styles.panelTitle}>
            Documents you may need later
          </h2>

          <p className={styles.panelNote}>
            You do not need to upload these now.
            Our staff will guide you when applying
            with a lender.
          </p>

          <ul className={styles.docList}>
            <li>
              Identity &amp; address proof
              (Aadhaar / Passport / Voter ID).
            </li>

            <li>
              PAN card &amp; passport-size photographs.
            </li>

            <li>
              Income proof or recent bank statements.
            </li>

            <li>
              Existing vehicle RC &amp; insurance copy.
            </li>
          </ul>
        </article>

        <article className={styles.panel}>
          <h2 className={styles.panelTitle}>
            Step-by-step finance process
          </h2>

          <ol className={styles.processList}>
            {PROCESS_STEPS.map((step) => (
              <li
                key={step.number}
                className={styles.processRow}
              >
                <span
                  className={styles.processNum}
                  aria-hidden="true"
                >
                  {step.number}
                </span>

                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </article>
      </section>

      {/* Frequently Asked Questions */}

      <section
        className={styles.sectionBlock}
        aria-labelledby="finance-faq-heading"
      >
        <h2
          id="finance-faq-heading"
          className={styles.blockTitle}
        >
          Frequently asked questions
        </h2>

        <div className={styles.faqList}>
          {FAQS.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={faq.question}
                className={styles.faqItem}
              >
                <h3 className={styles.faqHeading}>
                  <button
                    type="button"
                    id={`finance-faq-button-${index}`}
                    className={styles.faqTrigger}
                    aria-expanded={isOpen}
                    aria-controls={`finance-faq-${index}`}
                    onClick={() =>
                      setOpenFaq(isOpen ? null : index)
                    }
                  >
                    <span>{faq.question}</span>

                    <svg
                      className={`${styles.faqChevron} ${
                        isOpen ? styles.chevronOpen : ""
                      }`}
                      width="18"
                      height="18"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 6L8 10L12 6"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </h3>

                <div
                  id={`finance-faq-${index}`}
                  hidden={!isOpen}
                  aria-labelledby={`finance-faq-button-${index}`}
                >
                  <p className={styles.faqAnswer}>
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Finance Enquiry Section */}

      <section
        id="finance-form"
        ref={formSectionRef}
        className={styles.sectionBlock}
        aria-labelledby="finance-form-heading"
      >
        <h2
          id="finance-form-heading"
          className={styles.blockTitle}
        >
          Request finance assistance
        </h2>

        <p className={styles.formSub}>
          Short initial enquiry. No bank or ID documents
          are needed here.
        </p>

        {/* Stage 1: Finance Form */}

        {stage === "edit" && (
          <form
            className={styles.formCard}
            onSubmit={handleReview}
            noValidate
          >
            <h3
              ref={stageHeadingRef}
              tabIndex={-1}
              className={styles.panelTitle}
            >
              Customer &amp; Finance Details
            </h3>

            <div className={styles.formGrid}>
              <Input
                id="finance-customerName"
                name="customerName"
                label="Customer Name"
                placeholder="Full name"
                autoComplete="name"
                value={form.customerName}
                onChange={updateField}
                error={errors.customerName}
                required
              />

              <Input
                id="finance-phone"
                name="phone"
                label="Mobile Number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={updateField}
                error={errors.phone}
                required
              />

              {/* Available Vehicle Selection */}

              <div className={styles.fullWidth}>
                <Select
                  id="finance-selectedCarId"
                  name="selectedCarId"
                  label="Interested Vehicle (Optional)"
                  value={form.selectedCarId}
                  onChange={handleSelectCar}
                  error={errors.selectedCarId}
                >
                  <option value="">
                    General finance enquiry
                    (no car selected yet)
                  </option>

                  {AVAILABLE_CARS.map((car) => (
                    <option
                      key={car.id}
                      value={car.id}
                    >
                      {car.year} {car.brand} {car.model}{" "}
                      {car.variant} — {car.priceDisplay}
                    </option>
                  ))}
                </Select>
              </div>

              <Input
                id="finance-vehiclePrice"
                name="vehiclePrice"
                label="Vehicle Price in ₹ Lakh (Optional)"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="any"
                placeholder="e.g., 9.45"
                value={form.vehiclePrice}
                onChange={updateField}
                error={errors.vehiclePrice}
              />

              <Input
                id="finance-downPayment"
                name="downPayment"
                label="Down Payment in ₹ Lakh (Optional)"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="e.g., 2.0"
                value={form.downPayment}
                onChange={updateField}
                error={errors.downPayment}
              />

              <Select
                id="finance-tenureMonths"
                name="tenureMonths"
                label="Preferred Loan Tenure"
                value={form.tenureMonths}
                onChange={updateField}
                error={errors.tenureMonths}
              >
                <option value="24">24 months (2 years)</option>
                <option value="36">36 months (3 years)</option>
                <option value="48">48 months (4 years)</option>
                <option value="60">60 months (5 years)</option>
              </Select>

              <Select
                id="finance-interestRate"
                name="interestRate"
                label="Illustrative Interest Rate (% p.a.)"
                value={form.interestRate}
                onChange={updateField}
                error={errors.interestRate}
              >
                <option value="9.5">9.5% p.a.</option>
                <option value="11.5">11.5% p.a.</option>
                <option value="13.5">13.5% p.a.</option>
                <option value="15">15.0% p.a.</option>
              </Select>

              <Select
                id="finance-employmentType"
                name="employmentType"
                label="Employment Type (Optional)"
                value={form.employmentType}
                onChange={updateField}
              >
                <option value="">Prefer not to say / Skip</option>

                {selectOptions([
                  "Salaried",
                  "Self-Employed / Business",
                  "Other",
                ]).map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </Select>

              <Select
                id="finance-incomeRange"
                name="incomeRange"
                label="Monthly Income Range (Optional)"
                value={form.incomeRange}
                onChange={updateField}
              >
                <option value="">Prefer not to say / Skip</option>

                {selectOptions([
                  "₹25,000 – ₹50,000",
                  "₹50,000 – ₹1,00,000",
                  "Above ₹1,00,000",
                ]).map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </Select>

              <div className={styles.fullWidth}>
                <Textarea
                  id="finance-message"
                  name="message"
                  label="Additional Message (Optional)"
                  placeholder="Questions about EMI, documents, or preferred callback time..."
                  rows={3}
                  value={form.message}
                  onChange={updateField}
                />
              </div>
            </div>

            {/* EMI Calculator */}

            {emi && (
              <EMIEstimate
                emi={emi}
                tenure={form.tenureMonths}
              />
            )}

            <p className={styles.disclaimer}>
              Do not include bank passwords, account numbers,
              Aadhaar numbers or sensitive financial documents.
              Your information remains in this form until you
              explicitly continue to WhatsApp.
            </p>

            <div className={styles.actions}>
              <Button type="submit" variant="primary">
                Review Information
              </Button>

              <Button
                href={PRIMARY_PHONE_HREF}
                variant="secondary"
              >
                Call
              </Button>
            </div>
          </form>
        )}

        {/* Stage 2: Review Information */}

        {stage === "review" && (
          <div className={styles.confirmCard}>
            <span className={styles.eyebrow}>
              REVIEW INFORMATION
            </span>

            <h3
              ref={stageHeadingRef}
              tabIndex={-1}
              className={styles.confirmTitle}
            >
              Confirm your finance enquiry
            </h3>

            <dl className={styles.reviewGrid}>
              {reviewItems.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            {emi && (
              <EMIEstimate
                emi={emi}
                tenure={form.tenureMonths}
              />
            )}

            <p className={styles.disclaimer}>
              Loan application, interest rate and approval
              are subject to the finance provider&apos;s
              eligibility checks. An estimate is not a
              loan approval.
            </p>

            <div className={styles.actions}>
              <Button
                type="button"
                variant="primary"
                onClick={handlePrepareEnquiry}
              >
                Prepare WhatsApp / Call Enquiry
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() => changeStage("edit")}
              >
                Edit Details
              </Button>
            </div>
          </div>
        )}

        {/* Stage 3: Ready to Send */}

        {stage === "ready" && (
          <div className={styles.confirmCard}>
            <span className={styles.readyBadge}>
              READY TO SEND
            </span>

            <h3
              ref={stageHeadingRef}
              tabIndex={-1}
              className={styles.confirmTitle}
            >
              Your finance enquiry is ready,
              {" "}
              {form.customerName.trim()}.
            </h3>

            <p className={styles.confirmText}>
              Your information has been prepared locally.
              It has not been submitted to a server.
              Open WhatsApp and press Send, or contact
              our Coimbatore showroom directly.
            </p>

            <dl className={styles.reviewGrid}>
              <div>
                <dt>Interested Vehicle</dt>
                <dd>{carLabel}</dd>
              </div>

              <div>
                <dt>Loan Tenure</dt>
                <dd>{form.tenureMonths} months</dd>
              </div>

              <div>
                <dt>Estimated EMI</dt>
                <dd>
                  {emi
                    ? `${formatCurrency(emi.monthlyEmi)}/month`
                    : "Not calculated"}
                </dd>
              </div>

              <div>
                <dt>Enquiry Status</dt>
                <dd>Ready to send — not confirmed</dd>
              </div>
            </dl>

            <div
              className={styles.noticeBox}
              role="status"
            >
              Opening WhatsApp does not confirm that your
              enquiry has been received. Final loan approval
              and interest rates depend on the finance provider.
            </div>

            <div className={styles.actions}>
              <Button
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
              >
                Open WhatsApp &amp; Press Send
              </Button>

              <Button
                href={PRIMARY_PHONE_HREF}
                variant="secondary"
              >
                Call Showroom
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() => changeStage("edit")}
              >
                Edit Details
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={resetForm}
              >
                New Finance Enquiry
              </Button>
            </div>

            <div className={styles.navigationLinks}>
              <Link to="/cars">Browse Available Cars</Link>
              <Link to="/">Back to Home</Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function EMIEstimate({ emi, tenure }) {
  return (
    <div
      className={styles.emiEstimateBox}
      role="status"
      aria-live="polite"
    >
      <span className={styles.emiLabel}>
        Estimated Monthly EMI (Illustrative)
      </span>

      <strong className={styles.emiFigure}>
        {formatCurrency(emi.monthlyEmi)}
        <span>/month</span>
      </strong>

      <dl className={styles.emiBreakdown}>
        <div>
          <dt>Loan Amount</dt>
          <dd>{formatCurrency(emi.loanAmount)}</dd>
        </div>

        <div>
          <dt>Total Interest</dt>
          <dd>{formatCurrency(emi.totalInterest)}</dd>
        </div>

        <div>
          <dt>Total Payable</dt>
          <dd>{formatCurrency(emi.totalPayable)}</dd>
        </div>

        <div>
          <dt>Interest Rate &amp; Tenure</dt>
          <dd>
            {emi.interestRate}% p.a. / {tenure} months
          </dd>
        </div>
      </dl>

      <p className={styles.emiAssumptions}>
        Estimate only — processing fees, insurance and
        RC charges are separate. Not a loan approval.
      </p>
    </div>
  );
}

export default FinancePage;