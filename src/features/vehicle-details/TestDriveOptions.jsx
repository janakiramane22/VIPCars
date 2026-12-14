import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PRIMARY_PHONE_HREF } from "../../utils/contact";
import styles from "../../pages/CarDetails.module.css";

export function TestDriveOptions({ car, enquiry }) {
  const navigate = useNavigate();
  const {
    testDriveOpen,
    setTestDriveOpen,
    preferredTime,
    setPreferredTime,
    extraNote,
    setExtraNote,
    whatsappUrl,
  } = enquiry;

  if (car.status !== "Available") {
    const whatsappLabel =
      car.status === "Reserved"
        ? "Ask Status on WhatsApp"
        : car.status === "Sold"
          ? "Ask for Similar Cars on WhatsApp"
          : "Ask Showroom on WhatsApp";

    return (
      <div className={styles.ctaStack}>
        <Button variant="primary" fullWidth onClick={() => navigate("/cars")}>
          View Available Cars
        </Button>
        <Button
          variant="secondary"
          fullWidth
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {whatsappLabel}
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.ctaStack}>
      <Button
        variant="primary"
        fullWidth
        onClick={() => setTestDriveOpen((prev) => !prev)}
        aria-expanded={testDriveOpen}
        aria-controls="test-drive-panel"
      >
        {testDriveOpen ? "Hide Test Drive Options" : "Request Test Drive"}
        <svg
          className={styles.tdChevron}
          data-open={testDriveOpen || undefined}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Button>

      {testDriveOpen && (
        <div
          id="test-drive-panel"
          className={styles.testDrivePanel}
          aria-label="Test drive contact options"
        >
          <Input
            id="test-drive-preferred-time"
            name="preferredTime"
            type="text"
            placeholder="Preferred visit day/time (optional, e.g. Sat 11 AM)"
            value={preferredTime}
            onChange={(event) => setPreferredTime(event.target.value)}
            aria-label="Preferred visit day or time"
          />
          <Input
            id="test-drive-extra-note"
            name="extraNote"
            type="text"
            placeholder="Additional question (optional)"
            value={extraNote}
            onChange={(event) => setExtraNote(event.target.value)}
            aria-label="Additional question"
          />

          <p className={styles.tdNotice}>
            This opens WhatsApp with your car details prefilled. Tap Send, and our team will
            confirm availability and visit timing.
          </p>

          <div className={styles.tdActions}>
            <Button
              variant="whatsapp"
              fullWidth
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open WhatsApp
            </Button>
            <Button variant="secondary" fullWidth href={PRIMARY_PHONE_HREF}>
              Call
            </Button>
          </div>
        </div>
      )}

      {!testDriveOpen && (
        <Button variant="secondary" fullWidth href={PRIMARY_PHONE_HREF}>
          Call
        </Button>
      )}

      <Button variant="ghost" fullWidth onClick={() => navigate("/cars")}>
        ← Back to All Cars
      </Button>
    </div>
  );
}
