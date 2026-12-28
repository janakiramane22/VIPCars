import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { prepareSellPhoto } from "./compressVehiclePhoto";

export type VehiclePhotoPreview = {
  name: string;
  url: string;
  file: File;
};

export type PhotoValidationError = {
  code: "unsupported" | "oversize" | "unreadable";
  fileName?: string;
} | null;

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function useVehiclePhotos() {
  const [photos, setPhotos] = useState<VehiclePhotoPreview[]>([]);
  const [photoError, setPhotoError] = useState<PhotoValidationError>(null);
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false);
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const owned = urls.current;
    return () => {
      owned.forEach((url) => URL.revokeObjectURL(url));
      owned.clear();
    };
  }, []);

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length) return;

    setIsProcessingPhotos(true);
    const added: VehiclePhotoPreview[] = [];
    let nextError: PhotoValidationError = null;

    try {
      for (const file of files) {
        if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
          nextError = { code: "unsupported", fileName: file.name };
          continue;
        }
        try {
          const prepared = await prepareSellPhoto(file);
          const url = URL.createObjectURL(prepared);
          urls.current.add(url);
          added.push({ name: prepared.name, url, file: prepared });
        } catch (err) {
          const code = err instanceof Error && err.message === "OVERSIZE_IMAGE" ? "oversize" : "unreadable";
          nextError = { code, fileName: file.name };
        }
      }
      setPhotoError(nextError);
      if (added.length) {
        setPhotos((previous) => [...previous, ...added]);
      }
    } finally {
      setIsProcessingPhotos(false);
    }
  }

  function removePhoto(url: string) {
    URL.revokeObjectURL(url);
    urls.current.delete(url);
    setPhotos((previous) => previous.filter((photo) => photo.url !== url));
    setPhotoError(null);
  }

  function clearPhotos() {
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current.clear();
    setPhotos([]);
    setPhotoError(null);
  }

  return { photos, photoError, isProcessingPhotos, handlePhotoUpload, removePhoto, clearPhotos };
}
