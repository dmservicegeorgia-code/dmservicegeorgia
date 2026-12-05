import { IMAGE_LIMITS } from '@/config';
import type { ProductImage } from '@/types';
import { uid } from '@/utils';

let webpSupport: boolean | null = null;
function canEncodeWebp(): boolean {
  if (webpSupport !== null) return webpSupport;
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  webpSupport = c.toDataURL('image/webp').startsWith('data:image/webp');
  return webpSupport;
}

async function loadBitmap(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file);
    } catch {
      /* fall back to <img> decode (e.g. older Safari) */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function draw(source: ImageBitmap | HTMLImageElement, width: number, height: number, opaque: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('სურათის დამუშავება ვერ მოხერხდა');
  if (opaque) {
    // JPEG has no alpha: paint white instead of letting transparency turn black.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('სურათის შეკუმშვა ვერ მოხერხდა'))), type, quality),
  );
}

/**
 * Re-encodes the image until it fits `maxBytes`: first lowers quality
 * (0.82 → 0.5), then shrinks dimensions by 15% and tries again. Re-drawing on a
 * canvas also strips EXIF/GPS metadata.
 */
async function fit(
  source: ImageBitmap | HTMLImageElement,
  maxSide: number,
  maxBytes: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const type = canEncodeWebp() ? 'image/webp' : 'image/jpeg';
  let scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  for (let round = 0; round < 8; round++) {
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const canvas = draw(source, width, height, type === 'image/jpeg');
    for (let q = 0.82; q >= 0.5; q -= 0.08) {
      const blob = await encode(canvas, type, q);
      if (blob.size <= maxBytes) return { blob, width, height };
    }
    scale *= 0.85;
  }
  throw new Error('სურათის საკმარისად შეკუმშვა ვერ მოხერხდა');
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export interface ProcessedImage {
  full: Blob;
  thumb: Blob;
  width: number;
  height: number;
}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name}: ფაილი არ არის სურათი`);
  if (file.size > IMAGE_LIMITS.maxInputBytes) throw new Error(`${file.name}: ფაილი ძალიან დიდია (მაქს. 50 MB)`);
  return loadBitmap(file);
}

/**
 * Product photo: full image ≤1280px and ≤200 KB + thumbnail ≤400px and ≤30 KB
 * (WebP, JPEG fallback). Cards and lists only ever load the thumbnail.
 */
export async function processImage(file: File): Promise<ProcessedImage> {
  const bmp = await decode(file);
  try {
    const full = await fit(bmp, IMAGE_LIMITS.fullMax, IMAGE_LIMITS.fullMaxBytes);
    const thumb = await fit(bmp, IMAGE_LIMITS.thumbMax, IMAGE_LIMITS.thumbMaxBytes);
    return { full: full.blob, thumb: thumb.blob, width: full.width, height: full.height };
  } finally {
    if ('close' in bmp) bmp.close();
  }
}

/** Logo / category image: one file ≤800px and ≤100 KB (WebP keeps transparency). */
export async function processAsset(file: File): Promise<Blob> {
  const bmp = await decode(file);
  try {
    return (await fit(bmp, IMAGE_LIMITS.assetMax, IMAGE_LIMITS.assetMaxBytes)).blob;
  } finally {
    if ('close' in bmp) bmp.close();
  }
}

/** Prototype-only: inline the processed image as data URLs (mock storage). */
export async function processedToProductImage(p: ProcessedImage, alt: string): Promise<ProductImage> {
  const [url, thumb] = await Promise.all([blobToDataUrl(p.full), blobToDataUrl(p.thumb)]);
  return { id: uid('img'), url, thumb, width: p.width, height: p.height, alt };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
