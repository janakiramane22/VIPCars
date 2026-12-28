import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEnquiryForm } from "../../hooks/useEnquiryForm";
import { usePublicFormOptions } from "../../hooks/usePublicFormOptions";
import { getSubmittedOptionValue } from "../../services/publicFormOptionsApi";
import {
  buildEnquiryPayload,
  reportSellPhotoStatus,
  submitSellEnquiry,
  uploadSellPhotos,
  type EnquirySubmissionResponse,
} from "./enquiryApi";
import { getConsentText, INITIAL_FORM, type FormState } from "./sellForm";
import { validateSale } from "./validateSale";
import { useVehiclePhotos } from "./useVehiclePhotos";

export function useSellEnquiry() {
  const { form, setForm, errors, setErrors, stage, setStage, update } = useEnquiryForm(INITIAL_FORM);
  const { formOptions, isLoading: isOptionsLoading, error: optionsError, isUsingFallback } = usePublicFormOptions();
  const uploads = useVehiclePhotos();
  const touchedFieldsRef = useRef<Set<keyof FormState>>(new Set());
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<EnquirySubmissionResponse | null>(null);
  const [pendingRequest, setPendingRequest] = useState<{
    enquiryId: string;
    status: EnquirySubmissionResponse["status"];
    submittedAt: string;
    uploadToken: string;
  } | null>(null);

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
      let nextCategory = prev.category;
      let nextCondition = prev.condition;

      if (!touchedFieldsRef.current.has("category") && formOptions.vehicleCategories.length > 0) {
        const hasMatch = formOptions.vehicleCategories.some(
          (opt) => getSubmittedOptionValue("vehicleCategories", opt) === prev.category,
        );
        if (!hasMatch) {
          nextCategory = getSubmittedOptionValue("vehicleCategories", formOptions.vehicleCategories[0]);
        }
      }

      if (!touchedFieldsRef.current.has("condition") && formOptions.vehicleConditions.length > 0) {
        const hasMatch = formOptions.vehicleConditions.some(
          (opt) => getSubmittedOptionValue("vehicleConditions", opt) === prev.condition,
        );
        if (!hasMatch) {
          nextCondition = getSubmittedOptionValue("vehicleConditions", formOptions.vehicleConditions[0]);
        }
      }

      if (nextCategory === prev.category && nextCondition === prev.condition) {
        return prev;
      }
      return { ...prev, category: nextCategory, condition: nextCondition };
    });
  }, [formOptions.vehicleCategories, formOptions.vehicleConditions, setForm]);

  const isIneligibleCategory = useMemo(() => {
    if (form.category === "Commercial / Goods / 2-Wheeler") return true;
    const matched = formOptions.vehicleCategories.find(
      (opt) => getSubmittedOptionValue("vehicleCategories", opt) === form.category,
    );
    return matched?.value === "commercial-goods-2w";
  }, [form.category, formOptions.vehicleCategories]);

  function handleReview(event: React.FormEvent) {
    event.preventDefault();
    const next = validateSale(form);
    setErrors(next);
    if (isIneligibleCategory || Object.keys(next).length) return;
    setSubmitError(null);
    setReviewOpen(true);
  }

  const closeReview = useCallback(() => {
    setReviewOpen(false);
    setSubmitError(null);
  }, []);

  async function handleConfirmSubmit() {
    if (isSubmitting) return;
    const next = validateSale(form);
    setErrors(next);
    if (isIneligibleCategory || Object.keys(next).length) {
      setReviewOpen(false);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    let activeReq = pendingRequest;
    try {
      if (!activeReq) {
        const payload = buildEnquiryPayload(form, uploads.photos.length, getConsentText());
        const created = await submitSellEnquiry(payload);
        activeReq = {
          enquiryId: created.enquiryId,
          status: created.status,
          submittedAt: created.submittedAt,
          uploadToken: created.uploadToken ?? "",
        };
        if (uploads.photos.length > 0 && activeReq.uploadToken) {
          setPendingRequest(activeReq);
        }
      }

      if (uploads.photos.length > 0 && activeReq.uploadToken) {
        const uploadRes = await uploadSellPhotos(
          activeReq.enquiryId,
          activeReq.uploadToken,
          uploads.photos.map((p) => p.file),
        );
        setSubmissionResult({
          enquiryId: activeReq.enquiryId,
          status: activeReq.status,
          submittedAt: activeReq.submittedAt,
          photoUploadStatus: uploadRes.photoUploadStatus,
          uploadedPhotoCount: uploadRes.totalCount,
        });
      } else {
        setSubmissionResult({
          enquiryId: activeReq.enquiryId,
          status: activeReq.status,
          submittedAt: activeReq.submittedAt,
          photoUploadStatus: "none",
          uploadedPhotoCount: 0,
        });
      }

      setPendingRequest(null);
      setReviewOpen(false);
      setStage("confirmed");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (activeReq && uploads.photos.length > 0) {
        if (activeReq.uploadToken) {
          void reportSellPhotoStatus(activeReq.enquiryId, activeReq.uploadToken, "failed");
        }
        const reason =
          err instanceof Error
            ? err.message
            : "Photo upload failed.";
        setSubmitError(
          `Sell Request ${activeReq.enquiryId} was saved, but photo upload failed (${reason}). Click Retry Photo Upload — your request will not be duplicated.`,
        );
      } else {
        setSubmitError(
          err instanceof Error
            ? err.message
            : "Unable to submit your enquiry right now. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function finishWithoutPhotos() {
    if (!pendingRequest || isSubmitting) return;
    setSubmissionResult({
      enquiryId: pendingRequest.enquiryId,
      status: pendingRequest.status,
      submittedAt: pendingRequest.submittedAt,
      photoUploadStatus: "failed",
      uploadedPhotoCount: 0,
    });
    setPendingRequest(null);
    setSubmitError(null);
    setReviewOpen(false);
    setStage("confirmed");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    uploads.clearPhotos();
    touchedFieldsRef.current.clear();
    setErrors({});
    setSubmitError(null);
    setSubmissionResult(null);
    setPendingRequest(null);
    setReviewOpen(false);
    setForm({
      ...INITIAL_FORM,
      category:
        formOptions.vehicleCategories.length > 0
          ? getSubmittedOptionValue("vehicleCategories", formOptions.vehicleCategories[0])
          : INITIAL_FORM.category,
      condition:
        formOptions.vehicleConditions.length > 0
          ? getSubmittedOptionValue("vehicleConditions", formOptions.vehicleConditions[0])
          : INITIAL_FORM.condition,
    });
    setStage("edit");
  }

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
    isIneligibleCategory,
    reviewOpen,
    isSubmitting,
    submitError,
    submissionResult,
    hasPendingPhotoRetry: Boolean(pendingRequest),
    handleReview,
    closeReview,
    handleConfirmSubmit,
    finishWithoutPhotos,
    resetForm,
    ...uploads,
  };
}

export type SellEnquiry = ReturnType<typeof useSellEnquiry>;
