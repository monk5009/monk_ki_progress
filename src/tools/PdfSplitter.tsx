import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Scissors, Upload } from 'lucide-react';
import { parsePageRange } from '../utils/utilityLogic';
import { playClick, playWin } from '../utils/sounds';

export function PdfSplitter() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeInput, setRangeInput] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputPages, setOutputPages] = useState(0);

  const handleFile = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    setOutputUrl(null);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      setFile(f);
      setPageCount(doc.getPageCount());
      setRangeInput(doc.getPageCount() > 1 ? `1-${Math.min(2, doc.getPageCount())}` : '1');
    } catch {
      setError('Could not read that PDF. Make sure it is not password-protected.');
    }
  };

  const extract = async () => {
    if (!file) return;
    setError(null);
    setBusy(true);
    playClick();
    try {
      const selected = parsePageRange(rangeInput, pageCount);
      if (selected.length === 0) {
        setError(`Enter valid page numbers between 1 and ${pageCount} (e.g. 1-3, 5).`);
        setBusy(false);
        return;
      }
      const srcBytes = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(srcBytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        selected.map((p) => p - 1)
      );
      copied.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(blob));
      setOutputPages(selected.length);
      playWin();
    } catch {
      setError('Failed to extract pages from that PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 hover:border-[#2f7ec4] px-6 py-8 cursor-pointer transition-colors">
        <Upload className="w-7 h-7 text-[#2f7ec4] mb-2" />
        <span className="text-sm font-medium text-slate-800">
          {file ? `${file.name} (${pageCount} pages)` : 'Choose a PDF file to split'}
        </span>
        <span className="text-xs text-slate-500 mt-1">Processed privately inside your browser</span>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </label>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {file && pageCount > 0 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <label className="flex-1 space-y-1 text-xs font-semibold text-slate-700">
              <span>Pages to extract (1–{pageCount}, e.g. 1-2, 4)</span>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900"
              />
            </label>
            <button
              type="button"
              onClick={() => void extract()}
              disabled={busy}
              className="kova-press inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] disabled:opacity-60 px-6 text-sm font-semibold text-white"
            >
              <Scissors className="w-4 h-4" />
              {busy ? 'Extracting…' : 'Extract PDF'}
            </button>
          </div>

          {outputUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-800">
                Extracted {outputPages} {outputPages === 1 ? 'page' : 'pages'} cleanly!
              </p>
              <a
                href={outputUrl}
                download={`split-${file.name}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-semibold text-white"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
