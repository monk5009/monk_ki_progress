export const MAX_PDF_FILE_BYTES = 40 * 1024 * 1024; // 40 MB per file safety limit

export function validatePdfFile(file: File): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    return `"${file.name}" is not a PDF file. Please select .pdf files only.`;
  }
  if (file.size > MAX_PDF_FILE_BYTES) {
    return `"${file.name}" exceeds the 40 MB browser safety limit.`;
  }
  return null;
}

export async function getPdfPageCount(file: File): Promise<number> {
  const { PDFDocument } = await import('pdf-lib');
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  return doc.getPageCount();
}

export async function mergePdfFiles(files: File[]): Promise<{ blob: Blob; pageCount: number; url: string }> {
  if (files.length < 2) {
    throw new Error('Please add at least 2 PDF files to merge.');
  }
  const { PDFDocument } = await import('pdf-lib');
  const merged = await PDFDocument.create();

  for (const file of files) {
    const err = validatePdfFile(file);
    if (err) throw new Error(err);
    const bytes = await file.arrayBuffer();
    let src: Awaited<ReturnType<typeof PDFDocument.load>>;
    try {
      src = await PDFDocument.load(bytes, { ignoreEncryption: false });
    } catch {
      throw new Error(`Could not open "${file.name}". It may be password-protected or damaged.`);
    }
    const indices = src.getPageIndices();
    const copiedPages = await merged.copyPages(src, indices);
    copiedPages.forEach((p) => merged.addPage(p));
  }

  merged.setProducer('Kova Browser PDF Merger');
  merged.setCreationDate(new Date());
  const outBytes = await merged.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  return {
    blob,
    pageCount: merged.getPageCount(),
    url: URL.createObjectURL(blob),
  };
}

export async function optimizePdfFile(
  file: File,
  stripMetadata: boolean
): Promise<{
  blob: Blob;
  url: string;
  originalBytes: number;
  outputBytes: number;
  pageCount: number;
  savedBytes: number;
}> {
  const err = validatePdfFile(file);
  if (err) throw new Error(err);

  const { PDFDocument } = await import('pdf-lib');
  const bytes = await file.arrayBuffer();
  let src: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    src = await PDFDocument.load(bytes, { ignoreEncryption: false });
  } catch {
    throw new Error(`Could not open "${file.name}". Password-protected PDFs must be unlocked before optimizing.`);
  }

  // Copy pages into a fresh PDF document to drop unused/orphan objects
  const cleanDoc = await PDFDocument.create();
  const indices = src.getPageIndices();
  const copied = await cleanDoc.copyPages(src, indices);
  copied.forEach((p) => cleanDoc.addPage(p));

  if (!stripMetadata) {
    if (src.getTitle()) cleanDoc.setTitle(src.getTitle()!);
    if (src.getAuthor()) cleanDoc.setAuthor(src.getAuthor()!);
    if (src.getSubject()) cleanDoc.setSubject(src.getSubject()!);
  }

  const outBytes = await cleanDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });

  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  const savedBytes = file.size - blob.size;
  return {
    blob,
    url: URL.createObjectURL(blob),
    originalBytes: file.size,
    outputBytes: blob.size,
    pageCount: cleanDoc.getPageCount(),
    savedBytes,
  };
}

export type PdfPagePreset = 'fit' | 'a4' | 'letter';
export type PdfOrientation = 'portrait' | 'landscape' | 'auto';

async function fileToEmbeddableJpegBytes(file: File): Promise<{ bytes: Uint8Array; isPng: boolean }> {
  if (file.type === 'image/jpeg') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isPng: false };
  }
  if (file.type === 'image/png') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isPng: true };
  }
  // Convert WebP or other browser-readable image via Canvas to JPEG
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not read image "${file.name}".`));
      el.src = objectUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable in this browser.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image conversion failed.'))), 'image/jpeg', 0.92);
    });
    return { bytes: new Uint8Array(await blob.arrayBuffer()), isPng: false };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function imagesToPdf(
  files: File[],
  options: {
    pageSize: PdfPagePreset;
    orientation: PdfOrientation;
    marginPt: number;
  }
): Promise<{ blob: Blob; url: string; pageCount: number }> {
  if (files.length === 0) {
    throw new Error('Please add at least one image.');
  }
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();

  const SIZES: Record<'a4' | 'letter', [number, number]> = {
    a4: [595.28, 841.89],
    letter: [612, 792],
  };

  for (const file of files) {
    const { bytes, isPng } = await fileToEmbeddableJpegBytes(file);
    const embedded = isPng ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const imgW = embedded.width;
    const imgH = embedded.height;

    if (options.pageSize === 'fit') {
      const margin = options.marginPt;
      const page = pdf.addPage([imgW + margin * 2, imgH + margin * 2]);
      page.drawImage(embedded, { x: margin, y: margin, width: imgW, height: imgH });
    } else {
      let [pw, ph] = SIZES[options.pageSize];
      const useLandscape =
        options.orientation === 'landscape' ||
        (options.orientation === 'auto' && imgW > imgH);
      if (useLandscape) {
        [pw, ph] = [ph, pw];
      }
      const page = pdf.addPage([pw, ph]);
      const availW = Math.max(20, pw - options.marginPt * 2);
      const availH = Math.max(20, ph - options.marginPt * 2);
      const scale = Math.min(availW / imgW, availH / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      page.drawImage(embedded, {
        x: (pw - drawW) / 2,
        y: (ph - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  pdf.setProducer('Kova Browser Image to PDF');
  const outBytes = await pdf.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  return {
    blob,
    url: URL.createObjectURL(blob),
    pageCount: pdf.getPageCount(),
  };
}
