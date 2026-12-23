import { useNavigate } from "react-router-dom";
import { Button } from "./Button";
import { Card } from "./Card";
import { CarOutline } from "./CarOutline";
import { StatusBadge } from "./StatusBadge";
import styles from "./VehicleCard.module.css";
//import { Link } from "react-router-dom";

function getStatusKind(status) {
  if (status === "Sold") return "sold";
  if (status === "Reserved") return "reserved";
  return "available";
}

export function VehicleCard({
  id,
  image,
  imageAlt,
  imageMode = "cutout",
  name,
  brand,
  model,
  variant,
  year,
  fuel,
  transmission,
  km,
  priceDisplay,
  ownership,
  status,
  actionLabel = "View Details",
  onSelect,
  className,
}) {
  const navigate = useNavigate();

  const title = name || [brand, model].filter(Boolean).join(" ") || "Vehicle";
  const resolvedAlt =
    imageAlt || [year, brand, model, variant].filter(Boolean).join(" ") || title;

  const specParts = [
    typeof km === "number" ? `${km.toLocaleString("en-IN")} km` : null,
    fuel || null,
    transmission || null,
  ].filter(Boolean);

  function handleDetails() {
    if (onSelect) {
      onSelect(id);
    }
    if (id) {
      navigate(`/cars/${encodeURIComponent(id)}`);
    }
  }

  return (
    <Card interactive padding="none" className={className}>
      <article className={styles.article}>
        <div className={styles.mediaStage}>
          {year !== undefined && year !== null && (
            <span className={styles.yearTag}>{year}</span>
          )}
          {/* <Link
            to={`/cars/${id}`}
            className={styles.imageLink}
            aria-label={`View ${name} details`}
          >
            <img
              src={image}
              alt={imageAlt || name}
              className={styles.image}
            />
          </Link> */}
          {status && (
            <StatusBadge
              kind={getStatusKind(status)}
              label={status}
              className={styles.statusSlot}
            />
          )}

          {image ? (
            <img
              src={image}
              alt={resolvedAlt}
              className={imageMode === "photo" ? styles.photoImg : styles.cutoutImg}
            />
          ) : (
            <div className={styles.emptyMedia}>
              <CarOutline className={styles.carIcon} />
              <span className={styles.emptyLabel}>Photo coming soon</span>
            </div>
          )}
        </div>

        <div className={styles.body}>
          <h3 className={styles.title}>{title}</h3>
          {variant && <p className={styles.variant}>{variant}</p>}
          {specParts.length > 0 && <p className={styles.specs}>{specParts.join(" · ")}</p>}

          {(priceDisplay || ownership) && (
            <div className={styles.footerRow}>
              {priceDisplay && <span className={styles.price}>{priceDisplay}</span>}
              {ownership && <span className={styles.ownership}>{ownership}</span>}
            </div>
          )}

          {(id || onSelect) && (
            <div className={styles.actionRow}>
              <Button variant="secondary" fullWidth onClick={handleDetails}>
                {actionLabel}
              </Button>
            </div>
          )}
        </div>
      </article>
    </Card>
  );
}
