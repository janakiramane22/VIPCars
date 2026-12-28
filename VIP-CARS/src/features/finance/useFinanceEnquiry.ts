import { useCallback, useEffect, useRef, useState } from "react";
import { usePublicInventory } from "../../context/PublicInventoryContext";
import { type CarListing } from "../../data/cars";
import { usePublicSettings } from "../../context/PublicSettingsContext";
import { useEnquiryForm, type Errors } from "../../hooks/useEnquiryForm";
import { usePublicFormOptions } from "../../hooks/usePublicFormOptions";
import { getSubmittedOptionValue } from "../../services/publicFormOptionsApi";
import { isIndianMobile, whatsappLink } from "../../utils/contact";
import {
  FINANCE_CONSENT_VERSION,
  getFinanceConsentText,
  submitFinanceEnquiry,
  type FinanceEnquiryResponse,
} from "./financeApi";

type FormState = {
  customerName: string;
  phone: string;
  selectedCarId: string;
  vehiclePrice: string;
  downPayment: string;
  interestRate: string;
  tenureMonths: string;
  employmentType: string;
  incomeRange: string;
  message: string;
  consentAccepted: boolean;
};

export type EmiBreakdown = {
  loanAmount: number;
  monthlyEmi: number;
  totalPayable: number;
  interestRate: number;
};

function parseAmountToLakhs(raw: string): number {
  const num = parseFloat(raw.replace(/[^0-9.]/g, "")) || 0;
  if (num <= 0) return 0;
  return num >= 100 ? num / 100000 : num;
}

function calcEmiBreakdown(
  priceLakhs: number,
  downLakhs: number,
  annualRatePct: number,
  months: number,
): EmiBreakdown | null {
  const loanAmount = Math.round(Math.max(0, (priceLakhs - downLakhs) * 100000));
  if (loanAmount <= 0 || months <= 0 || annualRatePct <= 0) return null;
  const monthlyRate = annualRatePct / 100 / 12;
  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyEmi = Math.round((loanAmount * monthlyRate * factor) / (factor - 1));
  return {
    loanAmount,
    monthlyEmi,
    totalPayable: monthlyEmi * months,
    interestRate: annualRatePct,
  };
}

function emptyForm(car?: CarListing | null): FormState {
  const initialCar = car && car.status !== "Sold" ? car : null;
  return {
    customerName: "",
    phone: "",
    selectedCarId: initialCar?.id ?? "",
    vehiclePrice: initialCar ? String(initialCar.priceLakhs) : "",
    downPayment: "",
    interestRate: "11.5",
    tenureMonths: "48",
    employmentType: "",
    incomeRange: "",
    message: "",
    consentAccepted: false,
  };
}

export function useFinanceEnquiry(initialCar?: CarListing | null) {
  const { settings } = usePublicSettings();
  const { cars } = usePublicInventory();
  const validInitialCar = initialCar && initialCar.status !== "Sold" ? initialCar : null;
  const validInitialId = validInitialCar?.id ?? "";
  const prevInitialIdRef = useRef(validInitialId);
  const touchedFieldsRef = useRef<Set<keyof FormState>>(new Set());
  const { form, setForm, errors, setErrors, stage, setStage, update } = useEnquiryForm(emptyForm(initialCar));
  const { formOptions, isLoading: isOptionsLoading, error: optionsError, isUsingFallback } = usePublicFormOptions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<FinanceEnquiryResponse | null>(null);

  const handleFieldUpdate = useCallback(
    (field: keyof FormState) => {
      const handler = update(field);
      return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        touchedFieldsRef.current.add(field);
        handler(e);
      };
    },
    [update],
  );

  useEffect(() => {
    setForm((prev) => {
      let nextTenure = prev.tenureMonths;
      let nextRate = prev.interestRate;

      if (!touchedFieldsRef.current.has("tenureMonths") && formOptions.financeTenures.length > 0) {
        const hasMatch = formOptions.financeTenures.some(
          (opt) => Number(opt.value) === Number(prev.tenureMonths),
        );
        if (!hasMatch) {
          nextTenure = getSubmittedOptionValue("financeTenures", formOptions.financeTenures[0]);
        }
      }

      if (!touchedFieldsRef.current.has("interestRate") && formOptions.financeRates.length > 0) {
        const hasMatch = formOptions.financeRates.some(
          (opt) => Number(opt.value) === Number(prev.interestRate),
        );
        if (!hasMatch) {
          nextRate = getSubmittedOptionValue("financeRates", formOptions.financeRates[0]);
        }
      }

      if (nextTenure === prev.tenureMonths && nextRate === prev.interestRate) {
        return prev;
      }
      return { ...prev, tenureMonths: nextTenure, interestRate: nextRate };
    });
  }, [formOptions.financeTenures, formOptions.financeRates, setForm]);

  useEffect(() => {
    if (prevInitialIdRef.current === validInitialId) return;
    prevInitialIdRef.current = validInitialId;
    setForm((prev) => ({
      ...prev,
      selectedCarId: validInitialId,
      vehiclePrice: validInitialCar ? String(validInitialCar.priceLakhs) : "",
    }));
  }, [validInitialId, validInitialCar, setForm]);
  const selectedCar = cars.find((car) => car.id === form.selectedCarId);
  const emiBreakdown = calcEmiBreakdown(
    parseAmountToLakhs(form.vehiclePrice),
    parseAmountToLakhs(form.downPayment),
    parseFloat(form.interestRate) || 11.5,
    Number(form.tenureMonths),
  );

  const selectCar = (car: CarListing | null) => {
    setForm((prev) => ({
      ...prev,
      selectedCarId: car ? car.id : "",
      vehiclePrice: car ? String(car.priceLakhs) : "",
    }));
  };

  function validateForm(): Errors<FormState> {
    const next: Errors<FormState> = {};
    if (!form.customerName.trim()) next.customerName = "Customer name is required.";
    if (!isIndianMobile(form.phone)) next.phone = "Enter a valid 10-digit mobile number.";
    if (form.consentAccepted !== true) {
      next.consentAccepted = "Please confirm your consent before reviewing and submitting your finance enquiry.";
    }
    return next;
  }

  function handleReview(event: React.FormEvent) {
    event.preventDefault();
    const next = validateForm();
    setErrors(next);
    if (Object.keys(next).length) return;
    setSubmitError(null);
    setStage("review");
    document.getElementById("finance-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleConfirm() {
    if (isSubmitting) return;
    const next = validateForm();
    setErrors(next);
    if (Object.keys(next).length) {
      setStage("edit");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitFinanceEnquiry({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        selectedCarId: form.selectedCarId,
        carLabel,
        vehiclePrice: form.vehiclePrice.trim(),
        downPayment: form.downPayment.trim(),
        tenureMonths: form.tenureMonths,
        interestRate: form.interestRate,
        estimatedEmi: emiBreakdown?.monthlyEmi ?? null,
        employmentType: form.employmentType,
        incomeRange: form.incomeRange,
        message: form.message.trim(),
        consent: {
          accepted: form.consentAccepted === true,
          consentType: "finance_enquiry",
          consentVersion: FINANCE_CONSENT_VERSION,
          consentText: getFinanceConsentText(),
        },
      });
      setSubmissionResult(result);
      setStage("confirmed");
      document.getElementById("finance-form")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit your finance enquiry right now. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    touchedFieldsRef.current.clear();
    const base = emptyForm();
    const hasDefaultTenure = formOptions.financeTenures.some(
      (opt) => Number(opt.value) === Number(base.tenureMonths),
    );
    const hasDefaultRate = formOptions.financeRates.some(
      (opt) => Number(opt.value) === Number(base.interestRate),
    );
    setForm({
      ...base,
      tenureMonths:
        !hasDefaultTenure && formOptions.financeTenures.length > 0
          ? getSubmittedOptionValue("financeTenures", formOptions.financeTenures[0])
          : base.tenureMonths,
      interestRate:
        !hasDefaultRate && formOptions.financeRates.length > 0
          ? getSubmittedOptionValue("financeRates", formOptions.financeRates[0])
          : base.interestRate,
    });
    setErrors({});
    setSubmitError(null);
    setSubmissionResult(null);
    setStage("edit");
  }

  const carLabel = selectedCar
    ? `${selectedCar.year} ${selectedCar.brand} ${selectedCar.model} (${selectedCar.priceDisplay})`
    : "General finance enquiry (no specific car selected)";

  const whatsappUrl = whatsappLink(
    `Hi VIP CARS, I'd like finance assistance. Vehicle: ${carLabel}.${form.downPayment ? ` Down payment: ₹${parseAmountToLakhs(form.downPayment).toFixed(2)} lakh.` : ""} Tenure: ${form.tenureMonths || "Flexible"} months. Name: ${form.customerName}, Phone: ${form.phone}.`,
    settings.whatsappNumber,
  );

  return {
    form,
    errors,
    stage,
    setStage,
    update: handleFieldUpdate,
    formOptions,
    isOptionsLoading,
    optionsError,
    isUsingFallback,
    selectedCar,
    estimatedEmi: emiBreakdown?.monthlyEmi ?? null,
    emiBreakdown,
    carLabel,
    whatsappUrl,
    isSubmitting,
    submitError,
    submissionResult,
    selectCar,
    handleReview,
    handleConfirm,
    resetForm,
  };
}

export type FinanceEnquiry = ReturnType<typeof useFinanceEnquiry>;
