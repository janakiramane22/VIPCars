import { useCallback, useState } from "react";
import { CARS } from "../../data/cars";
import { whatsappLink } from "../../utils/contact";
import { buildSellEnquiryMessage } from "./buildSellEnquiryMessage";
import { createInitialForm, INELIGIBLE_CATEGORY } from "./sellForm";
import { useVehiclePhotos } from "./useVehiclePhotos";
import { validateSale } from "./validateSale";

const FIELD_ELEMENT_IDS = {
  brand: "sell-brand",
  model: "sell-model",
  year: "sell-year",
  km: "sell-km",
  condition: "sell-condition",
  selectedVehicleId: "sell-exchange-vehicle",
  ownerName: "sell-customer-name",
  phone: "sell-customer-phone",
};

function focusFirstInvalidField(errors) {
  const firstKey = Object.keys(FIELD_ELEMENT_IDS).find((key) => errors[key]);
  if (!firstKey) return;
  const el = document.getElementById(FIELD_ELEMENT_IDS[firstKey]);
  if (el) {
    el.focus();
  }
}

export function useSellEnquiry(initialMode = "Sell") {
  const [form, setForm] = useState(() => createInitialForm(initialMode));
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState("editing");
  const uploads = useVehiclePhotos();

  const isExchange = form.intent === "Exchange";
  const isIneligibleCategory = form.category === INELIGIBLE_CATEGORY;
  const selectedCar = form.selectedVehicleId
    ? CARS.find((car) => car.id === form.selectedVehicleId) ?? null
    : null;
  const isSelectedCarUnavailable = Boolean(
    form.selectedVehicleId && (!selectedCar || selectedCar.status !== "Available")
  );
  const reviewOpen = stage === "reviewing";

  function updateField(field) {
    return (event) => {
      const value = event.target.value;
      setForm((previous) => ({ ...previous, [field]: value }));
      setErrors((previous) => {
        if (!previous[field]) return previous;
        const next = { ...previous };
        delete next[field];
        return next;
      });
    };
  }

  function changeIntent(intent) {
    setForm((previous) => ({
      ...previous,
      intent: intent === "Exchange" ? "Exchange" : "Sell",
    }));
    setErrors((previous) => {
      if (!previous.selectedVehicleId) return previous;
      const next = { ...previous };
      delete next.selectedVehicleId;
      return next;
    });
  }

  function handleReview(event) {
    event.preventDefault();
    if (isIneligibleCategory) return;

    const nextErrors = validateSale(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalidField(nextErrors);
      return;
    }

    setStage("reviewing");
  }

  const closeReview = useCallback(() => {
    setStage("editing");
  }, []);

  function revalidateBeforeWhatsApp() {
    const nextErrors = validateSale(form);
    setErrors(nextErrors);
    if (isIneligibleCategory || Object.keys(nextErrors).length > 0) {
      setStage("editing");
      requestAnimationFrame(() => focusFirstInvalidField(nextErrors));
      return false;
    }
    return true;
  }

  function handleContinueToWhatsApp() {
    if (!revalidateBeforeWhatsApp()) {
      return false;
    }
    setStage("nextSteps");
    window.scrollTo({ top: 0, behavior: "auto" });
    return true;
  }

  function editEnquiry() {
    setStage("editing");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function resetForm() {
    uploads.clearPhotos();
    setErrors({});
    setStage("editing");
    setForm(createInitialForm(initialMode));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const enquiryMessage = buildSellEnquiryMessage(form, {
    selectedCar,
    photoCount: uploads.photos.length,
  });
  const whatsappUrl = whatsappLink(enquiryMessage);

  return {
    form,
    errors,
    stage,
    isExchange,
    isIneligibleCategory,
    selectedCar,
    isSelectedCarUnavailable,
    reviewOpen,
    whatsappUrl,
    updateField,
    changeIntent,
    handleReview,
    closeReview,
    revalidateBeforeWhatsApp,
    handleContinueToWhatsApp,
    editEnquiry,
    resetForm,
    ...uploads,
  };
}
