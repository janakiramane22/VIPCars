import { formatOperatingHoursSummary, usePublicSettings } from "../../context/PublicSettingsContext";
import { Button } from "../../components/ui/Button";
import { MechanicVerifiedBadge } from "../../components/ui/MechanicVerifiedBadge";
import { StatusBadge, type BadgeKind } from "../../components/ui/StatusBadge";
import type { CarListing } from "../../data/cars";
import styles from "../../pages/CarDetails.module.css";

type Props = { car: CarListing; onOpenFinance: () => void; children: React.ReactNode };

export function VehicleSummary({ car, onOpenFinance, children }: Props) {
  const { settings } = usePublicSettings();
  const statusKind: BadgeKind =
    car.status === "Sold" ? "sold" : car.status === "Reserved" ? "reserved" : "available";
  const statusLabel =
    car.status === "Sold"
      ? "Sold"
      : car.status === "Reserved"
        ? "Reserved"
        : "Available";

  return (
    <aside className={styles.stickyCol}>
      <div className={styles.summaryCard}>
        <div className={styles.statusRow}>
          <span className={styles.vehicleId}>{car.id}</span>
          <div className={styles.statusBadges}>
            <MechanicVerifiedBadge verified={car.isMechanicVerified === true} />
            <StatusBadge kind={statusKind} label={statusLabel} />
          </div>
        </div>

        {car.status === "Sold" && (
          <div className={styles.noticeBox} data-tone="error" role="status">
            {"This vehicle has been sold. Browse similar available cars below or ask our team on WhatsApp."}
          </div>
        )}

        {car.status === "Reserved" && (
          <div className={styles.noticeBox} data-tone="warning" role="status">
            {"This vehicle is currently reserved. Availability is not immediate—contact our showroom to check status."}
          </div>
        )}

        <h1 className={styles.carTitle}>
          {car.year} {car.brand} {car.model}
        </h1>
        <p className={styles.carVariant}>
          {car.variant} · {car.km.toLocaleString("en-IN")} km · {car.fuel} · {car.transmission}
        </p>

        <div className={styles.priceBox}>
          <div>
            <span className={styles.priceLabel}>{"Asking Price"}</span>
            <div className={styles.priceValue}>{car.priceDisplay}</div>
          </div>
          <div className={styles.ownerRight}>
            <span className={styles.priceLabel}>{"Ownership"}</span>
            <div className={styles.ownerValue}>{car.ownership}</div>
          </div>
        </div>

        {children}

        <div className={styles.financeBox}>
          <h2 className={styles.financeTitle}>{"Finance Assistance"}</h2>
          <p className={styles.financeText}>
            {"Finance, insurance, and RC transfer assistance is available. Eligibility and terms depend on the finance provider."}
          </p>
          <Button variant="secondary" fullWidth onClick={onOpenFinance}>
            {"Explore Finance Assistance →"}
          </Button>
        </div>

        <div className={styles.showroomBox}>
          <p className={styles.showroomNote}>
            {settings.fullAddress} · {formatOperatingHoursSummary(settings.operatingHours.days)}
          </p>
          <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className={styles.directionsLink}>
            {"Get Showroom Directions →"}
          </a>
        </div>
      </div>
    </aside>
  );
}
