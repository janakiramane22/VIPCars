import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { PRIMARY_PHONE_HREF } from "../../utils/contact";
import {
  buildEnquiryOverview,
  getNextStepGuidance,
  hasPopulatedEnquiry,
} from "./nextStepsHelpers";
import styles from "./EnquiryNextSteps.module.css";

function MessageIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v9a2.5 2.5 0 01-2.5 2.5H9l-4.5 3.5V17A2.5 2.5 0 014 14.5v-9z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EnquiryNextSteps({
  form,
  isExchange,
  selectedCar,
  photoCount,
  whatsappUrl,
  revalidateBeforeWhatsApp,
  onEditEnquiry,
  onStartNewEnquiry,
}) {
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const overview = buildEnquiryOverview(form, { selectedCar, photoCount });
  const steps = getNextStepGuidance({ isExchange, photoCount });
  const isPopulated = hasPopulatedEnquiry(form, photoCount);

  if (!overview) {
    return null;
  }

  const vehicleLine = [overview.year, overview.brand, overview.model, overview.variant]
    .filter(Boolean)
    .join(" ");

  function handleResetClick() {
    if (!isPopulated) {
      onStartNewEnquiry();
      return;
    }
    setConfirmingReset(true);
  }

  return (
    <section className={styles.card} aria-labelledby="next-steps-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>ENQUIRY NEXT STEPS</span>
        <div className={styles.titleRow}>
          <MessageIcon />
          <h1 id="next-steps-heading" ref={headingRef} tabIndex={-1} className={styles.title}>
            Continue Your Enquiry
          </h1>
        </div>
        <p className={styles.subtitle}>
          Your enquiry details are prepared. Complete the process by sending your message to VIP
          CARS on WhatsApp.
        </p>
      </div>

      <div className={styles.notice} role="note">
        <strong>Message not confirmed:</strong> Opening WhatsApp does not confirm that your
        enquiry has been sent or received. If WhatsApp does not open on your device, you can retry
        below or call the showroom directly.
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Enquiry Overview</h2>
        <dl className={styles.overviewGrid}>
          <div>
            <dt>Enquiry Type</dt>
            <dd>{overview.enquiryType}</dd>
          </div>
          <div>
            <dt>Preferred Contact Method</dt>
            <dd>{overview.contactMethod}</dd>
          </div>
          <div className={styles.fullSpan}>
            <dt>Vehicle</dt>
            <dd>{vehicleLine}</dd>
          </div>
          <div>
            <dt>Locally Selected Photos</dt>
            <dd>{overview.photoCount}</dd>
          </div>

          {overview.exchange && (
            <>
              <div className={styles.fullSpan}>
                <dt>Selected VIP CARS Vehicle</dt>
                <dd>{overview.exchange.selectedVehicle || "None selected"}</dd>
              </div>
              <div>
                <dt>Interested Brand / Model</dt>
                <dd>{overview.exchange.interestedBrandModel || "Not specified"}</dd>
              </div>
              <div>
                <dt>Preferred Budget</dt>
                <dd>{overview.exchange.preferredBudget || "Not specified"}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>What to Do Next</h2>
        <ol className={styles.stepsList}>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <p className={styles.disclaimer}>
        Final valuation depends on physical inspection. No purchase or exchange value is guaranteed
        before assessment.
      </p>

      <div className={styles.primaryActions}>
        <Button
          variant="whatsapp"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => {
            if (!revalidateBeforeWhatsApp()) {
              event.preventDefault();
            }
          }}
        >
          Return to WhatsApp
        </Button>
        <Button type="button" variant="secondary" onClick={onEditEnquiry}>
          Edit Enquiry
        </Button>
        <Button variant="secondary" href={PRIMARY_PHONE_HREF}>
          Call Showroom
        </Button>
      </div>

      {confirmingReset && (
        <div className={styles.resetConfirm} role="alertdialog" aria-label="Confirm start new enquiry">
          <p>
            Starting a new enquiry will clear your entered vehicle and contact details and remove all
            selected photos.
          </p>
          <div className={styles.resetActions}>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                setConfirmingReset(false);
                onStartNewEnquiry();
              }}
            >
              Clear &amp; Start New
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmingReset(false)}
            >
              Keep Current Enquiry
            </Button>
          </div>
        </div>
      )}

      <div className={styles.secondaryLinks}>
        <Button type="button" variant="ghost" onClick={() => navigate("/cars")}>
          Browse Available Cars
        </Button>
        <Button type="button" variant="ghost" onClick={() => navigate("/")}>
          Back to Home
        </Button>
        {!confirmingReset && (
          <Button type="button" variant="ghost" onClick={handleResetClick}>
            Start New Enquiry
          </Button>
        )}
      </div>

      <p className={styles.tempNote}>
        Unsaved enquiry details are kept in memory for this session only and are cleared if you
        refresh or leave this page.
      </p>
    </section>
  );
}
