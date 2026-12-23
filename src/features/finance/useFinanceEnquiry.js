import { useCallback, useMemo, useState } from "react";
import { CARS } from "../../data/cars";
import { getVehicleById } from "../../services/vehicleService";
import { whatsappLink } from "../../utils/contact";
import {
  buildFinanceWhatsappMessage,
  calculateEmiBreakdown,
  createInitialFinanceForm,
  resolveAvailableCar,
  validateFinanceForm,
} from "./financeHelpers";

const FIELD_ORDER = [
  "customerName",
  "phone",
  "selectedCarId",
  "vehiclePrice",
  "downPayment",
  "tenureMonths",
  "interestRate",
];

const FIELD_IDS = {
  customerName: "finance-customer-name",
  phone: "finance-phone",
  selectedCarId: "finance-selected-car",
  vehiclePrice: "finance-vehicle-price",
  downPayment: "finance-down-payment",
  tenureMonths: "finance-tenure-months",
  interestRate: "finance-interest-rate",
};

export function useFinanceEnquiry(
  initialCarId = "",
  { onScrollToForm, onFocusReview, onFocusNextSteps } = {}
) {
  const [form, setForm] = useState(() => createInitialFinanceForm(initialCarId, CARS));
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState("edit");

  const selectedCar = useMemo(
    () => resolveAvailableCar(form.selectedCarId, CARS),
    [form.selectedCarId]
  );

  const emiBreakdown = useMemo(
    () =>
      calculateEmiBreakdown({
        vehiclePrice: form.vehiclePrice,
        downPayment: form.downPayment,
        interestRate: form.interestRate,
        tenureMonths: form.tenureMonths,
      }),
    [form.vehiclePrice, form.downPayment, form.interestRate, form.tenureMonths]
  );

  const scrollToFormSection = useCallback(() => {
    onScrollToForm?.();
  }, [onScrollToForm]);

  const updateField = useCallback((field) => {
    return (event) => {
      const value = event.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    };
  }, []);

  const handleSelectCar = useCallback((event) => {
    const id = event.target.value;
    const found = getVehicleById(id);
    const availableCar = found && found.status === "Available" ? found : null;
    setForm((prev) => ({
      ...prev,
      selectedCarId: availableCar ? availableCar.id : id,
      vehiclePrice:
        availableCar && typeof availableCar.priceLakhs === "number"
          ? String(availableCar.priceLakhs)
          : "",
    }));
    setErrors((prev) => {
      if (!prev.selectedCarId && !prev.vehiclePrice && !prev.downPayment) return prev;
      const next = { ...prev };
      delete next.selectedCarId;
      delete next.vehiclePrice;
      delete next.downPayment;
      return next;
    });
  }, []);

  const handleReview = useCallback(
    (event) => {
      event.preventDefault();
      const nextErrors = validateFinanceForm(form, { carsList: CARS });
      setErrors(nextErrors);

      const firstInvalid = FIELD_ORDER.find((key) => Boolean(nextErrors[key]));
      if (firstInvalid) {
        const targetId = FIELD_IDS[firstInvalid];
        if (targetId && typeof document !== "undefined") {
          document.getElementById(targetId)?.focus();
        }
        return;
      }

      setStage("review");
      scrollToFormSection();
      onFocusReview?.();
    },
    [form, scrollToFormSection, onFocusReview]
  );

  const handleProceedToNextSteps = useCallback(() => {
    const nextErrors = validateFinanceForm(form, { carsList: CARS });
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStage("edit");
      return;
    }
    setStage("nextSteps");
    scrollToFormSection();
    onFocusNextSteps?.();
  }, [form, scrollToFormSection, onFocusNextSteps]);

  const handleEdit = useCallback(() => {
    setStage("edit");
    scrollToFormSection();
  }, [scrollToFormSection]);

  const resetForm = useCallback(() => {
    setForm(createInitialFinanceForm("", CARS));
    setErrors({});
    setStage("edit");
    scrollToFormSection();
  }, [scrollToFormSection]);

  const carLabel = selectedCar
    ? `${selectedCar.year} ${selectedCar.brand} ${selectedCar.model} (${selectedCar.priceDisplay})`
    : "General finance enquiry (no specific car selected)";

  const whatsappMessage = useMemo(
    () => buildFinanceWhatsappMessage(form, { carsList: CARS, emiBreakdown }),
    [form, emiBreakdown]
  );

  const whatsappUrl = useMemo(() => whatsappLink(whatsappMessage), [whatsappMessage]);

  return {
    form,
    errors,
    stage,
    selectedCar,
    emiBreakdown,
    carLabel,
    whatsappUrl,
    scrollToFormSection,
    updateField,
    handleSelectCar,
    handleReview,
    handleProceedToNextSteps,
    handleEdit,
    resetForm,
  };
}
