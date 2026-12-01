import { uploadImage } from "../actions";

const MAX_EDGE = 2000; // px, longest side after resizing

/** Resize in the browser and re-encode as WebP (JPEG where the browser can't), so uploads stay small. */
export async function prepare(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string, q: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
  const size = { width: canvas.width, height: canvas.height };
  const webp = await encode("image/webp", 0.82);
  if (webp?.type === "image/webp") return { blob: webp, ...size };
  const jpeg = await encode("image/jpeg", 0.85);
  if (!jpeg) throw new Error("encode failed");
  return { blob: jpeg, ...size };
}

/** Resizes and uploads one photo. Resolves to an upload token or a message to show. */
export async function uploadPhoto(
  file: File,
): Promise<{ token: string; width: number; height: number } | { error: string }> {
  try {
    const { blob, width, height } = await prepare(file);
    const form = new FormData();
    form.append("file", blob, blob.type === "image/webp" ? "photo.webp" : "photo.jpg");
    const res = await uploadImage(form);
    return "error" in res ? res : { token: res.token, width, height };
  } catch (e) {
    console.error(e);
    return { error: "Couldn't read this photo. Try a JPEG." };
  }
}
