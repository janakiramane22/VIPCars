import type { VehiclePhotoPreview } from "./useVehiclePhotos";
import styles from "./SellReviewModal.module.css";

type Props = {
  photos: VehiclePhotoPreview[];
};

export function SellReviewPhotoGrid({ photos }: Props) {
  if (photos.length === 0) return null;
  return (
    <div className={styles.fullSpan}>
      <dt>{"Photo Previews"}</dt>
      <dd>
        <div className={styles.photoPreviewGrid}>
          {photos.map((photo) => (
            <figure key={photo.url} className={styles.photoPreviewCard}>
              <img src={photo.url} alt={photo.name} className={styles.photoPreviewImg} />
            </figure>
          ))}
        </div>
      </dd>
    </div>
  );
}
