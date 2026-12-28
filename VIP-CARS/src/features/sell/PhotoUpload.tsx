import styles from "../../pages/SellCar.module.css";
import type { SellEnquiry } from "./useSellEnquiry";

type Props = Pick<SellEnquiry, "photos" | "photoError" | "isProcessingPhotos" | "handlePhotoUpload" | "removePhoto">;

export function PhotoUpload({ photos, photoError, isProcessingPhotos, handlePhotoUpload, removePhoto }: Props) {
  const errorMessage = photoError
    ? photoError.code === "unsupported"
      ? `"${photoError.fileName}" is not a supported image file. Please choose a JPEG, PNG, or WebP image.`
      : photoError.code === "oversize"
        ? `"${photoError.fileName}" could not be compressed to a suitable upload size. Please choose another image.`
        : `"${photoError.fileName}" could not be read. Please choose another image.`
    : null;

  return (
    <div className={styles.uploadBox}>
      <div className={styles.uploadTop}>
        <div>
          <span className={styles.fieldLabel}>Add Photos (Optional)</span>
          <p className={styles.uploadHint}>
            Upload photos of your car to help our team understand its condition.
          </p>
        </div>
        <label htmlFor="sell-photos" className={styles.uploadBtn} aria-disabled={isProcessingPhotos}>
          <span>{isProcessingPhotos ? "Processing Photos…" : "Add Photos"}</span>
          <input
            id="sell-photos"
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={handlePhotoUpload}
            disabled={isProcessingPhotos}
          />
        </label>
      </div>

      {photos.length > 0 && (
        <p className={styles.uploadHint} role="status" aria-live="polite">
          {`${photos.length} ${photos.length === 1 ? "photo" : "photos"} selected`}
        </p>
      )}

      {errorMessage && (
        <p className={styles.errorText} role="alert">
          {errorMessage}
        </p>
      )}

      {photos.length > 0 && (
        <div className={styles.previewGrid}>
          {photos.map((photo) => (
            <div key={photo.url} className={styles.previewItem}>
              <img src={photo.url} alt={photo.name} />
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
