import { useEffect, useRef, useState } from "react";

export const PHOTO_LIMIT = 6;
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
export const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validatePhotoFiles(files, existingCount = 0) {
  const accepted = [];
  let error = null;
  let currentCount = existingCount;

  for (const file of files) {
    if (currentCount >= PHOTO_LIMIT) {
      error = { code: "limit", fileName: file.name, limit: PHOTO_LIMIT };
      break;
    }
    if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
      error = { code: "unsupported", fileName: file.name };
      continue;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      error = { code: "oversize", fileName: file.name };
      continue;
    }
    accepted.push(file);
    currentCount += 1;
  }

  return { accepted, error };
}

export function useVehiclePhotos() {
  const [photos, setPhotos] = useState([]);
  const [photoError, setPhotoError] = useState(null);
  const ownedUrlsRef = useRef(new Set());

  useEffect(() => {
    const owned = ownedUrlsRef.current;
    return () => {
      owned.forEach((url) => URL.revokeObjectURL(url));
      owned.clear();
    };
  }, []);

  function handlePhotoUpload(event) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    const { accepted, error } = validatePhotoFiles(files, ownedUrlsRef.current.size);

    const added = accepted.map((file, idx) => {
      const url = URL.createObjectURL(file);
      ownedUrlsRef.current.add(url);
      return {
        id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
        name: file.name,
        url,
        failed: false,
      };
    });

    setPhotoError(error);
    if (added.length > 0) {
      setPhotos((previous) => [...previous, ...added]);
    }
    input.value = "";
  }

  function markPhotoFailed(url) {
    setPhotos((previous) =>
      previous.map((photo) => (photo.url === url ? { ...photo, failed: true } : photo))
    );
  }

  function removePhoto(url) {
    URL.revokeObjectURL(url);
    ownedUrlsRef.current.delete(url);
    setPhotos((previous) => previous.filter((photo) => photo.url !== url));
    setPhotoError(null);
  }

  function clearPhotos() {
    ownedUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    ownedUrlsRef.current.clear();
    setPhotos([]);
    setPhotoError(null);
  }

  return {
    photos,
    photoError,
    handlePhotoUpload,
    markPhotoFailed,
    removePhoto,
    clearPhotos,
  };
}
