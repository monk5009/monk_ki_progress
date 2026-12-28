import { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Maximize2, RotateCcw, Trash2 } from 'lucide-react';
import { playClick } from '../utils/sounds';

const COLORS = ['#1e293b', '#2f7ec4', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#f8fafc'];

export function WhiteboardTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState('#1e293b');
  const [size, setSize] = useState(4);
  const [erasing, setErasing] = useState(false);
  const [chalkboard, setChalkboard] = useState(false);
  const drawingRef = useRef(false);
  const historyRef = useRef<string[]>([]);

  const getBg = (isChalk: boolean) => (isChalk ? '#1f2d27' : '#ffffff');

  const fillBackground = (ctx: CanvasRenderingContext2D, w: number, h: number, isChalk: boolean) => {
    ctx.fillStyle = getBg(isChalk);
    ctx.fillRect(0, 0, w, h);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    fillBackground(ctx, canvas.width, canvas.height, chalkboard);
    historyRef.current = [];
  }, [chalkboard]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(canvas.toDataURL());
    if (historyRef.current.length > 20) historyRef.current.shift();

    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = erasing ? size * 5 : size;
    ctx.strokeStyle = erasing ? getBg(chalkboard) : color;
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  const undo = () => {
    playClick();
    const last = historyRef.current.pop();
    const canvas = canvasRef.current;
    if (!last || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = last;
  };

  const clearBoard = () => {
    playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(canvas.toDataURL());
    fillBackground(ctx, canvas.width, canvas.height, chalkboard);
  };

  const downloadPng = () => {
    playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'kova-whiteboard.png';
    a.click();
  };

  const toggleFullscreen = () => {
    playClick();
    if (!document.fullscreenElement) {
      void stageRef.current?.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  return (
    <div ref={stageRef} className="space-y-4 bg-white dark:bg-slate-900 rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                playClick();
                setErasing(false);
                setColor(c);
              }}
              aria-label={`Select color ${c}`}
              className={`h-7 w-7 rounded-full border-2 transition-transform ${
                !erasing && color === c ? 'border-[#2f7ec4] scale-110' : 'border-slate-300 dark:border-slate-600'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            type="button"
            onClick={() => {
              playClick();
              setErasing((v) => !v);
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              erasing
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Eraser</span>
          </button>
          <select
            aria-label="Brush size"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="h-8 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs text-slate-800 dark:text-slate-100"
          >
            <option value={2}>Thin</option>
            <option value={4}>Medium</option>
            <option value={8}>Thick</option>
            <option value={14}>Bold</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClick();
              const next = !chalkboard;
              setChalkboard(next);
              setColor(next ? '#f8fafc' : '#1e293b');
            }}
            className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {chalkboard ? 'Whiteboard' : 'Chalkboard'}
          </button>
          <button
            type="button"
            onClick={undo}
            aria-label="Undo"
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={clearBoard}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center gap-1 rounded-md bg-[#2f7ec4] hover:bg-[#2166a6] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Full screen"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
        <canvas
          ref={canvasRef}
          width={1200}
          height={640}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerLeave={handleUp}
          className="w-full h-[380px] sm:h-[440px] touch-none cursor-crosshair block"
        />
      </div>
    </div>
  );
}
