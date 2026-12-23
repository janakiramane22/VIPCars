import { useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { CustomerFields } from "../features/sell/CustomerFields";
import { EnquiryNextSteps } from "../features/sell/EnquiryNextSteps";
import { ExchangeFields } from "../features/sell/ExchangeFields";
import { PhotoUpload } from "../features/sell/PhotoUpload";
import { SellIntro } from "../features/sell/SellIntro";
import { SellReviewModal } from "../features/sell/SellReviewModal";
import { useSellEnquiry } from "../features/sell/useSellEnquiry";
import { VehicleFields } from "../features/sell/VehicleFields";
import styles from "./SellCar.module.css";

const INTENT_OPTIONS = [
  { value: "Sell", label: "Sell My Car" },
  { value: "Exchange", label: "Exchange Car" },
];

export function SellCarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "exchange" ? "Exchange" : "Sell";
  const reviewBtnRef = useRef(null);
  const firstIntentBtnRef = useRef(null);

  const enquiry = useSellEnquiry(initialMode);
  const {
    form,
    errors,
    stage,
    isExchange,
    isIneligibleCategory,
    reviewOpen,
    changeIntent,
    handleReview,
    closeReview,
    revalidateBeforeWhatsApp,
    handleContinueToWhatsApp,
    editEnquiry,
    resetForm,
    updateField,
    photos,
    photoError,
    handlePhotoUpload,
    markPhotoFailed,
    removePhoto,
    selectedCar,
    whatsappUrl,
  } = enquiry;

  function handleIntentSelect(mode) {
    changeIntent(mode);
    if (mode === "Exchange") {
      setSearchParams({ mode: "exchange" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  function handleCloseReview() {
    closeReview();
    requestAnimationFrame(() => reviewBtnRef.current?.focus());
  }

  function handleEditEnquiry() {
    editEnquiry();
    requestAnimationFrame(() => firstIntentBtnRef.current?.focus());
  }

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/" className={styles.crumbLink}>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className={styles.crumbCurrent} aria-current="page">
          {isExchange ? "Exchange Car" : "Sell My Car"}
        </span>
      </nav>

      {stage === "nextSteps" ? (
        <EnquiryNextSteps
          form={form}
          isExchange={isExchange}
          selectedCar={selectedCar}
          photoCount={photos.length}
          whatsappUrl={whatsappUrl}
          revalidateBeforeWhatsApp={revalidateBeforeWhatsApp}
          onEditEnquiry={handleEditEnquiry}
          onStartNewEnquiry={resetForm}
        />
      ) : (
        <>
          <SellIntro isExchange={isExchange} />

          <form className={styles.formCard} onSubmit={handleReview} noValidate>
            <div className={styles.intentRow}>
              <span className={styles.fieldLabel}>Enquiry Type</span>
              <div className={styles.intentToggle} role="group" aria-label="Enquiry Type">
                {INTENT_OPTIONS.map((opt, idx) => (
                  <button
                    key={opt.value}
                    ref={idx === 0 ? firstIntentBtnRef : undefined}
                    type="button"
                    className={styles.intentBtn}
                    data-active={form.intent === opt.value || undefined}
                    aria-pressed={form.intent === opt.value}
                    onClick={() => handleIntentSelect(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <VehicleFields
                form={form}
                errors={errors}
                updateField={updateField}
                isExchange={isExchange}
                isIneligibleCategory={isIneligibleCategory}
              />
              <PhotoUpload
                photos={photos}
                photoError={photoError}
                handlePhotoUpload={handlePhotoUpload}
                markPhotoFailed={markPhotoFailed}
                removePhoto={removePhoto}
              />
            </div>

            {isExchange && (
              <ExchangeFields
                form={form}
                errors={errors}
                updateField={updateField}
              />
            )}

            <CustomerFields
              form={form}
              errors={errors}
              updateField={updateField}
              isExchange={isExchange}
            />

            <p className={styles.ruleNote}>
              {isExchange
                ? "Valuation is subject to physical inspection. No guaranteed exchange value is promised before assessment."
                : "Reviewing or sending via WhatsApp does not guarantee purchase or an offer. Our team reviews every enquiry and may require a physical inspection."}
            </p>

            <div className={styles.submitRow}>
              <Button
                ref={reviewBtnRef}
                type="submit"
                variant="primary"
                disabled={isIneligibleCategory}
              >
                Review Details
              </Button>
            </div>
          </form>

          {reviewOpen && (
            <SellReviewModal
              form={form}
              photos={photos}
              isExchange={isExchange}
              selectedCar={selectedCar}
              whatsappUrl={whatsappUrl}
              onContinueToWhatsApp={handleContinueToWhatsApp}
              closeReview={handleCloseReview}
            />
          )}
        </>
      )}
    </div>
  );
}
