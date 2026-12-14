import { StatusBadge } from "../../components/ui/StatusBadge";
import styles from "../../pages/CarDetails.module.css";

function isPresent(value) {
  return value !== undefined && value !== null && value !== "";
}

export function VehicleInformation({ car }) {
  const rawSpecs = [
    ["Manufacturing Year", car.year],
    [
      "Kilometres Driven",
      typeof car.km === "number" ? `${car.km.toLocaleString("en-IN")} km` : null,
    ],
    ["Fuel Type", car.fuel],
    ["Transmission", car.transmission],
    ["Ownership", car.ownership],
    ["Showroom Location", car.location],
    ["Body Type", car.bodyType],
    ["Engine", car.engine],
    ["Exterior Colour", car.color],
    ["RTO Registration", car.rto],
    ["Insurance", car.insurance],
  ];
  const essentialSpecs = rawSpecs.filter(([, value]) => isPresent(value));

  const inspectionList = Array.isArray(car.inspectionSummary) ? car.inspectionSummary : [];
  const documentsList = Array.isArray(car.documentsVerified) ? car.documentsVerified : [];

  const historyKind =
    car.historyStatus === "Available"
      ? "history-available"
      : car.historyStatus === "Partial"
        ? "history-partial"
        : "history-unavailable";

  const historyLabel =
    car.historyStatus === "Available"
      ? "Service Records Available"
      : car.historyStatus === "Partial"
        ? "History: Partial"
        : "History: Unavailable";

  return (
    <>
      {essentialSpecs.length > 0 && (
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Essential Specifications</h2>
          <dl className={styles.specGrid}>
            {essentialSpecs.map(([label, value]) => (
              <div key={label} className={styles.specItem}>
                <dt className={styles.specLabel}>{label}</dt>
                <dd className={styles.specValue}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Inspection &amp; Documentation</h2>
          <StatusBadge
            kind={inspectionList.length > 0 ? "report-pending" : "report-unavailable"}
            label={inspectionList.length > 0 ? "Report: Ask Showroom" : "Report Unavailable"}
          />
        </div>

        {inspectionList.length > 0 ? (
          <ul className={styles.checkList}>
            {inspectionList.map((point) => (
              <li key={point}>
                <span className={styles.checkDot} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.panelText}>
            Written inspection details are not listed for this vehicle. Contact our showroom for
            current inspection status.
          </p>
        )}

        <div className={styles.subDivider} />
        <h3 className={styles.subTitle}>Document Verification Listed</h3>
        {documentsList.length > 0 ? (
          <ul className={styles.checkList}>
            {documentsList.map((doc) => (
              <li key={doc}>
                <span className={styles.checkDot} aria-hidden="true" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.panelText}>
            Document verification details not listed — ask showroom.
          </p>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Service &amp; Vehicle History</h2>
          <StatusBadge kind={historyKind} label={historyLabel} />
        </div>
        <p className={styles.panelText}>
          {car.historyNotes || "Previous service records were not available for review."}
        </p>
      </section>
    </>
  );
}
