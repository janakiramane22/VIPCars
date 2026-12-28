import { StatusBadge, type BadgeKind } from "../../components/ui/StatusBadge";
import type { CarListing } from "../../data/cars";
import styles from "../../pages/CarDetails.module.css";

type Spec = readonly [string, string | number];

function SpecPanel({ title, specs }: { title: string; specs: Spec[] }) {
  if (!specs.length) return null;
  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>{title}</h2>
      <dl className={styles.specGrid}>
        {specs.map(([label, value]) => (
          <div key={label} className={styles.specItem}>
            <dt className={styles.specLabel}>{label}</dt>
            <dd className={styles.specValue}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function VehicleInformation({ car }: { car: CarListing }) {

  const rawSpecs: Spec[] = [
    ["Manufacturing Year", car.year],
    ["Kilometres Driven", `${car.km.toLocaleString("en-IN")} km`],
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
  const essentialSpecs = rawSpecs.filter(([, val]) => Boolean(val));

  const historyKind: BadgeKind =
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
      <SpecPanel title={"Essential Specifications"} specs={essentialSpecs} />

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>{"Inspection & Documentation"}</h2>
          <StatusBadge
            kind={car.inspectionSummary.length ? "report-pending" : "report-unavailable"}
            label={
              car.inspectionSummary.length
                ? "Report: Ask Showroom"
                : "Report Unavailable"
            }
          />
        </div>

        {car.inspectionSummary.length > 0 ? (
          <ul className={styles.checkList}>
            {car.inspectionSummary.map((point) => (
              <li key={point}>
                <span className={styles.checkDot} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.panelText}>
            {"Written inspection details are not listed for this vehicle. Contact our showroom for current inspection status."}
          </p>
        )}

        <div className={styles.subDivider} />
        <h3 className={styles.subTitle}>{"Document Verification Listed"}</h3>
        {car.documentsVerified.length > 0 ? (
          <ul className={styles.checkList}>
            {car.documentsVerified.map((doc) => (
              <li key={doc}>
                <span className={styles.checkDot} aria-hidden="true" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.panelText}>
            {"Document verification details not listed — ask showroom."}
          </p>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>{"Service & Vehicle History"}</h2>
          <StatusBadge kind={historyKind} label={historyLabel} />
        </div>
        <p className={styles.panelText}>
          {car.historyNotes || "Previous service records were not available for review."}
        </p>
      </section>
    </>
  );
}
