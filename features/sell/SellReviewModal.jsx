import { useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import { normalizeIndianMobile, PRIMARY_PHONE_HREF } from "../../utils/contact";
import styles from "./SellReviewModal.module.css";

function formatExpectedPrice(raw) {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) return "Not specified";
  return trimmed.startsWith("₹") ? trimmed : `₹${trimmed}`;
}

export function SellReviewModal({
  form,
  photos,
  isExchange,
  selectedCar,
  whatsappUrl,
  onContinueToWhatsApp,
  closeReview,
}) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeReview();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll("button:not([disabled]), a[href]")
      );
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeReview]);

  const normalizedPhone = normalizeIndianMobile(form.phone) || form.phone.trim();
  const vehicleTitle = [form.year, form.brand.trim(), form.model.trim(), form.variant.trim()]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.backdrop} onClick={closeReview}>
      <div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sell-review-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>REVIEW ENQUIRY</span>
            <h2 id="sell-review-title" className={styles.title}>
              {isExchange ? "Confirm Exchange Details" : "Confirm Sell Details"}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={closeReview}
            aria-label="Close review modal"
          >
            ×
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.notice} role="note">
            Online enquiry submission is not connected yet. Continue to WhatsApp to send your
            details directly to VIP CARS. Photos must be attached manually in the WhatsApp chat.
          </div>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Customer Information</h3>
            <dl className={styles.grid}>
              <div>
                <dt>Name</dt>
                <dd>{form.ownerName.trim()}</dd>
              </div>
              <div>
                <dt>Contact Number</dt>
                <dd>
                  {normalizedPhone} ({form.contactMethod})
                </dd>
              </div>
              <div>
                <dt>City</dt>
                <dd>{form.city.trim() || "Not specified"}</dd>
              </div>
              {form.notes.trim() && (
                <div className={styles.fullSpan}>
                  <dt>Additional Information</dt>
                  <dd>{form.notes.trim()}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Vehicle Information</h3>
            <dl className={styles.grid}>
              <div>
                <dt>Enquiry Type</dt>
                <dd>{isExchange ? "Exchange Car" : "Sell My Car"}</dd>
              </div>
              <div>
                <dt>Vehicle Category</dt>
                <dd>{form.category}</dd>
              </div>
              <div className={styles.fullSpan}>
                <dt>Vehicle</dt>
                <dd>{vehicleTitle}</dd>
              </div>
              <div>
                <dt>Kilometres</dt>
                <dd>{Number(form.km).toLocaleString("en-IN")} km</dd>
              </div>
              <div>
                <dt>Fuel</dt>
                <dd>{form.fuel || "Not specified"}</dd>
              </div>
              <div>
                <dt>Transmission</dt>
                <dd>{form.transmission || "Not specified"}</dd>
              </div>
              <div>
                <dt>Condition</dt>
                <dd>{form.condition}</dd>
              </div>
              <div>
                <dt>{isExchange ? "Expected Value" : "Expected Price"}</dt>
                <dd>{formatExpectedPrice(form.expectedPrice)}</dd>
              </div>
              <div>
                <dt>Photos Selected</dt>
                <dd>{photos.length}</dd>
              </div>
            </dl>
          </section>

          {isExchange && (
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Exchange Details</h3>
              <dl className={styles.grid}>
                <div className={styles.fullSpan}>
                  <dt>Selected VIP CARS Vehicle</dt>
                  <dd>
                    {selectedCar
                      ? `${selectedCar.year} ${selectedCar.brand} ${selectedCar.model} (ID: ${selectedCar.id})`
                      : "None selected"}
                  </dd>
                </div>
                <div>
                  <dt>Interested Brand / Model</dt>
                  <dd>
                    {[form.interestedBrand.trim(), form.interestedModel.trim()]
                      .filter(Boolean)
                      .join(" ") || "Not specified"}
                  </dd>
                </div>
                <div>
                  <dt>Preferred Budget</dt>
                  <dd>{form.preferredBudget.trim() || "Not specified"}</dd>
                </div>
              </dl>
            </section>
          )}
        </div>

        <div className={styles.footer}>
          <Button variant="ghost" href={PRIMARY_PHONE_HREF}>
            Call Showroom
          </Button>
          <Button type="button" variant="secondary" onClick={closeReview}>
            Edit Details
          </Button>
          <Button
            variant="whatsapp"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => {
              if (!onContinueToWhatsApp()) {
                event.preventDefault();
              }
            }}
          >
            Continue to WhatsApp
          </Button>
        </div>
      </div>
    </div>
  );
}
