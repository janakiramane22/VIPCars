export const MAX_SELL_PHOTO_BYTES = 5 * 1024 * 1024;
const COMPRESS_THRESHOLD_BYTES = 1.5 * 1024 * 1024;
const MAX_DIMENSION_PX = 1920;

async function decodeImage(file: File): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("UNREADABLE_IMAGE"));
    el.src = url;
  });
  return {
    width: img.naturalWidth,
    height: img.naturalHeight,
    draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    cleanup: () => URL.revokeObjectURL(url),
  };
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality));
}

export async function prepareSellPhoto(file: File): Promise<File> {
  if (file.size === 0) throw new Error("UNREADABLE_IMAGE");

  let decoded: Awaited<ReturnType<typeof decodeImage>>;
  try {
    decoded = await decodeImage(file);
  } catch {
    throw new Error("UNREADABLE_IMAGE");
  }

  try {
    const maxSide = Math.max(decoded.width, decoded.height);
    if (file.size <= COMPRESS_THRESHOLD_BYTES && maxSide <= MAX_DIMENSION_PX) {
      return file;
    }

    const scale = maxSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / maxSide : 1;
    const targetW = Math.max(1, Math.round(decoded.width * scale));
    const targetH = Math.max(1, Math.round(decoded.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      if (file.size <= MAX_SELL_PHOTO_BYTES) return file;
      throw new Error("OVERSIZE_IMAGE");
    }

    decoded.draw(ctx, targetW, targetH);

    for (const quality of [0.84, 0.72, 0.6]) {
      const blob = await canvasToBlob(canvas, quality);
      if (blob && blob.size <= MAX_SELL_PHOTO_BYTES) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "vehicle-photo";
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
      }
    }

    throw new Error("OVERSIZE_IMAGE");
  } finally {
    decoded.cleanup();
  }
}
