import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { SHOWROOM_MAP_URL } from "../../utils/contact";
import styles from "../../pages/CarDetails.module.css";

function getStatusBadgeProps(status) {
  if (status === "Sold") return { kind: "sold", label: "Sold" };
  if (status === "Reserved") return { kind: "reserved", label: "Reserved" };
  if (status === "Available") return { kind: "available", label: "Available" };
  return { kind: "report-unavailable", label: "Availability Unconfirmed" };
}

export function VehicleSummary({ car, children }) {
  const navigate = useNavigate();
  const badge = getStatusBadgeProps(car.status);

  const metaParts = [
    car.variant || null,
    typeof car.km === "number" ? `${car.km.toLocaleString("en-IN")} km` : null,
    car.fuel || null,
    car.transmission || null,
  ].filter(Boolean);

  return (
    <aside className={styles.stickyCol}>
      <div className={styles.summaryCard}>
        <div className={styles.statusRow}>
          <span className={styles.vehicleId}>{car.id}</span>
          <StatusBadge kind={badge.kind} label={badge.label} />
        </div>

        {car.status === "Sold" && (
          <div className={styles.noticeBox} data-tone="error" role="status">
            This vehicle has been sold. Browse similar available cars below or ask our team on
            WhatsApp.
          </div>
        )}

        {car.status === "Reserved" && (
          <div className={styles.noticeBox} data-tone="warning" role="status">
            This vehicle is currently reserved. Availability is not immediate—contact our showroom
            to check status.
          </div>
        )}

        {car.status !== "Available" && car.status !== "Sold" && car.status !== "Reserved" && (
          <div className={styles.noticeBox} data-tone="warning" role="status">
            Availability for this vehicle is not confirmed. Contact our showroom to check current
            status.
          </div>
        )}

        <h1 className={styles.carTitle}>
          {[car.year, car.brand, car.model].filter(Boolean).join(" ")}
        </h1>

        {metaParts.length > 0 && <p className={styles.carVariant}>{metaParts.join(" · ")}</p>}

        {(car.priceDisplay || car.ownership) && (
          <div className={styles.priceBox}>
            {car.priceDisplay && (
              <div>
                <span className={styles.priceLabel}>Asking Price</span>
                <div className={styles.priceValue}>{car.priceDisplay}</div>
              </div>
            )}
            {car.ownership && (
              <div className={styles.ownerRight}>
                <span className={styles.priceLabel}>Ownership</span>
                <div className={styles.ownerValue}>{car.ownership}</div>
              </div>
            )}
          </div>
        )}

        {children}

        <div className={styles.financeBox}>
          <h2 className={styles.financeTitle}>Finance Assistance</h2>
          <p className={styles.financeText}>
            Finance, insurance, and RC transfer assistance is available. Eligibility and terms depend
            on the finance provider.
          </p>
          <Button variant="secondary" fullWidth onClick={() => navigate("/finance")}>
            Explore Finance Assistance →
          </Button>
        </div>

        <div className={styles.showroomBox}>
          <p className={styles.showroomNote}>
            468 Ponnaiyan Street, Cross Cut Road, Ram Nagar, Gandhipuram, Coimbatore · Mon–Sat,
            9:30 AM – 7:30 PM
          </p>
          <a
            href={SHOWROOM_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.directionsLink}
          >
            Get Showroom Directions →
          </a>
        </div>
      </div>
    </aside>
  );
}
