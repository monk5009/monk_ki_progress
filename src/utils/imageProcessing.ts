export const MAX_IMAGE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety limit
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export interface ProcessedImage {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  originalBytes: number;
  outputBytes: number;
  mimeType: string;
  qualityUsed: number;
}

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return 'Please choose a JPG, PNG, or WebP image file.';
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return 'This image is larger than 25 MB. Please select a smaller image so your browser stays fast.';
  }
  return null;
}

export function loadImageElement(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read this image. It may be corrupted or in an unsupported format.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Your browser could not encode the processed image.'));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function drawToCanvas(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  fillWhiteForJpeg: boolean
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetWidth));
  canvas.height = Math.max(1, Math.round(targetHeight));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable in this browser.');
  if (fillWhiteForJpeg) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function compressImage(
  file: File,
  options: {
    quality: number; // 0.1 to 1.0
    maxWidth?: number;
    outputMime?: 'image/jpeg' | 'image/webp' | 'image/png';
  }
): Promise<ProcessedImage> {
  const { img, objectUrl } = await loadImageElement(file);
  try {
    const outMime = options.outputMime ?? (file.type === 'image/png' ? 'image/webp' : (file.type as 'image/jpeg' | 'image/webp'));
    let width = img.naturalWidth;
    let height = img.naturalHeight;
    if (options.maxWidth && width > options.maxWidth) {
      const ratio = options.maxWidth / width;
      width = options.maxWidth;
      height = Math.round(height * ratio);
    }
    const canvas = drawToCanvas(img, width, height, outMime === 'image/jpeg');
    const blob = await canvasToBlob(canvas, outMime, outMime === 'image/png' ? undefined : options.quality);
    return {
      blob,
      url: URL.createObjectURL(blob),
      width: canvas.width,
      height: canvas.height,
      originalBytes: file.size,
      outputBytes: blob.size,
      mimeType: outMime,
      qualityUsed: options.quality,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function resizeImage(
  file: File,
  options: {
    width: number;
    height: number;
    outputMime: 'image/jpeg' | 'image/png' | 'image/webp';
    quality: number;
  }
): Promise<ProcessedImage> {
  const { img, objectUrl } = await loadImageElement(file);
  try {
    const canvas = drawToCanvas(img, options.width, options.height, options.outputMime === 'image/jpeg');
    const blob = await canvasToBlob(
      canvas,
      options.outputMime,
      options.outputMime === 'image/png' ? undefined : options.quality
    );
    return {
      blob,
      url: URL.createObjectURL(blob),
      width: canvas.width,
      height: canvas.height,
      originalBytes: file.size,
      outputBytes: blob.size,
      mimeType: options.outputMime,
      qualityUsed: options.quality,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function reduceImageToTargetKb(
  file: File,
  targetKb: number,
  outputMime: 'image/jpeg' | 'image/webp' = 'image/jpeg'
): Promise<ProcessedImage & { hitTarget: boolean; note?: string }> {
  const targetBytes = Math.max(5, targetKb) * 1024;
  const { img, objectUrl } = await loadImageElement(file);
  try {
    let scale = 1;
    let bestBlob: Blob | null = null;
    let bestWidth = img.naturalWidth;
    let bestHeight = img.naturalHeight;
    let bestQuality = 0.85;

    // Try binary searching quality first, then gently scale dimensions if needed
    for (let scaleAttempt = 0; scaleAttempt < 6; scaleAttempt++) {
      const w = Math.max(80, Math.round(img.naturalWidth * scale));
      const h = Math.max(80, Math.round(img.naturalHeight * scale));
      const canvas = drawToCanvas(img, w, h, outputMime === 'image/jpeg');

      let low = 0.08;
      let high = 0.96;
      let candidateBlob: Blob | null = null;
      let candidateQ = 0.5;

      for (let i = 0; i < 7; i++) {
        const mid = (low + high) / 2;
        const b = await canvasToBlob(canvas, outputMime, mid);
        if (b.size <= targetBytes) {
          candidateBlob = b;
          candidateQ = mid;
          low = mid; // try higher quality that still fits under target
        } else {
          high = mid;
        }
      }

      if (candidateBlob) {
        bestBlob = candidateBlob;
        bestWidth = w;
        bestHeight = h;
        bestQuality = candidateQ;
        break;
      }

      // Track smallest produced blob as fallback
      const lowestBlob = await canvasToBlob(canvas, outputMime, 0.08);
      if (!bestBlob || lowestBlob.size < bestBlob.size) {
        bestBlob = lowestBlob;
        bestWidth = w;
        bestHeight = h;
        bestQuality = 0.08;
      }

      scale *= 0.72;
      if (w <= 120 && h <= 120) break;
    }

    if (!bestBlob) {
      throw new Error('Could not reduce this image. Please try another file.');
    }

    const hitTarget = bestBlob.size <= targetBytes;
    return {
      blob: bestBlob,
      url: URL.createObjectURL(bestBlob),
      width: bestWidth,
      height: bestHeight,
      originalBytes: file.size,
      outputBytes: bestBlob.size,
      mimeType: outputMime,
      qualityUsed: Number(bestQuality.toFixed(2)),
      hitTarget,
      note: hitTarget
        ? undefined
        : `Reached the smallest practical size (${(bestBlob.size / 1024).toFixed(1)} KB) without making the image unreadable. Try a higher target KB or WebP format.`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function extensionForMime(mimeType: string): string {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}
