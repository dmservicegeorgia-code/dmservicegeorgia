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

function resize(
  source: ImageBitmap | HTMLImageElement,
  max: number,
  quality: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const scale = Math.min(1, max / Math.max(source.width, source.height));
  const width = Math.round(source.width * scale);
  const height = Math.round(source.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('სურათის დამუშავება ვერ მოხერხდა');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  const type = canEncodeWebp() ? 'image/webp' : 'image/jpeg';
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve({ blob, width, height }) : reject(new Error('სურათის შეკუმშვა ვერ მოხერხდა'))),
      type,
      quality,
    ),
  );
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

/**
 * Compresses an uploaded file in the browser before upload: a WebP (or JPEG
 * fallback) full image capped at 1600px and a 480px thumbnail. This keeps
 * Supabase Storage usage and egress low.
 */
export async function processImage(file: File): Promise<ProcessedImage> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name}: ფაილი არ არის სურათი`);
  if (file.size > IMAGE_LIMITS.maxInputBytes) throw new Error(`${file.name}: ფაილი ძალიან დიდია (მაქს. 15 MB)`);
  const bmp = await loadBitmap(file);
  const full = await resize(bmp, IMAGE_LIMITS.fullMax, IMAGE_LIMITS.quality);
  const thumb = await resize(bmp, IMAGE_LIMITS.thumbMax, IMAGE_LIMITS.thumbQuality);
  if ('close' in bmp) bmp.close();
  return { full: full.blob, thumb: thumb.blob, width: full.width, height: full.height };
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
