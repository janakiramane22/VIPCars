import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { findCarById } from "../features/vehicle-details/galleryHelpers";
import { SimilarCars } from "../features/vehicle-details/SimilarCars";
import { TestDriveOptions } from "../features/vehicle-details/TestDriveOptions";
import { useTestDrive } from "../features/vehicle-details/useTestDrive";
import { VehicleGallery } from "../features/vehicle-details/VehicleGallery";
import { VehicleInformation } from "../features/vehicle-details/VehicleInformation";
import { VehicleSummary } from "../features/vehicle-details/VehicleSummary";
import { PRIMARY_PHONE_HREF } from "../utils/contact";
import styles from "./CarDetails.module.css";

function CarDetailsContent({ car }) {
  const navigate = useNavigate();
  const enquiry = useTestDrive(car);

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/" className={styles.crumbLink}>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/cars" className={styles.crumbLink}>
          All Cars
        </Link>
        <span aria-hidden="true">/</span>
        <span className={styles.crumbCurrent} aria-current="page">
          {car.year} {car.brand} {car.model}
        </span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          <VehicleGallery car={car} />
          <VehicleInformation car={car} />
          <SimilarCars currentCar={car} />
        </div>

        <VehicleSummary car={car}>
          <TestDriveOptions car={car} enquiry={enquiry} />
        </VehicleSummary>
      </div>

      <div className={styles.mobileBar} aria-label="Quick contact actions">
        {car.status === "Sold" ? (
          <Button variant="primary" fullWidth onClick={() => navigate("/cars")}>
            Available Cars
          </Button>
        ) : (
          <Button variant="secondary" fullWidth href={PRIMARY_PHONE_HREF}>
            Call
          </Button>
        )}
        <Button
          variant="whatsapp"
          fullWidth
          href={enquiry.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </Button>
      </div>
    </div>
  );
}

export function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const decodedId = id ? decodeURIComponent(id) : "";
  const car = findCarById(decodedId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [decodedId]);

  if (!car) {
    return (
      <div className={styles.page}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/" className={styles.crumbLink}>
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/cars" className={styles.crumbLink}>
            All Cars
          </Link>
          <span aria-hidden="true">/</span>
          <span className={styles.crumbCurrent} aria-current="page">
            Vehicle Not Found
          </span>
        </nav>

        <div className={styles.notFoundWrap}>
          <ErrorState
            title="Vehicle Not Found"
            message="The requested vehicle could not be found in our current listings. It may have been removed or the link may be outdated."
          />
          <div className={styles.notFoundActions}>
            <Button variant="primary" onClick={() => navigate("/cars")}>
              Back to All Cars
            </Button>
            <Button variant="secondary" onClick={() => navigate("/")}>
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <CarDetailsContent key={car.id} car={car} />;
}
