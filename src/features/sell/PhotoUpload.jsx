import { useRef } from "react";
import { Button } from "../../components/ui/Button";
import styles from "../../pages/SellCar.module.css";
import { PHOTO_LIMIT } from "./useVehiclePhotos";

export function PhotoUpload({
  photos,
  photoError,
  handlePhotoUpload,
  markPhotoFailed,
  removePhoto,
}) {
  const fileInputRef = useRef(null);

  const errorMessage = photoError
    ? photoError.code === "unsupported"
      ? `"${photoError.fileName}" is not a supported image file. Please retry with JPG, PNG, or WebP.`
      : photoError.code === "oversize"
        ? `"${photoError.fileName}" exceeds 10 MB. Please choose a smaller image and retry.`
        : `You can select up to ${photoError.limit ?? PHOTO_LIMIT} photos. Additional files were not added.`
    : null;

  const atLimit = photos.length >= PHOTO_LIMIT;

  return (
    <div className={styles.uploadBox}>
      <div className={styles.uploadTop}>
        <div>
          <span className={styles.fieldLabel}>
            Vehicle Photos (Optional · {photos.length} / {PHOTO_LIMIT} selected)
          </span>
          <p className={styles.uploadHint}>
            Previewed locally on your device. If continuing via WhatsApp, please attach these
            photos directly in the chat.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            id="sell-photos"
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handlePhotoUpload}
            disabled={atLimit}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={atLimit}
            onClick={() => fileInputRef.current?.click()}
          >
            {errorMessage ? "Retry Selection" : "+ Add Photos"}
          </Button>
        </div>
      </div>

      {errorMessage && (
        <p className={styles.errorText} role="alert">
          {errorMessage}
        </p>
      )}

      {photos.length > 0 && (
        <div className={styles.previewGrid}>
          {photos.map((photo) => (
            <div key={photo.id} className={styles.previewItem}>
              {photo.failed ? (
                <div className={styles.previewFallback}>
                  <span>Preview unavailable</span>
                </div>
              ) : (
                <img
                  src={photo.url}
                  alt={photo.name}
                  onError={() => markPhotoFailed(photo.url)}
                />
              )}
              <button
                type="button"
                className={styles.removePhoto}
                onClick={() => removePhoto(photo.url)}
                aria-label={`Remove ${photo.name}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
