import { useEffect, useState } from 'react';
import { Lightbulb, Pencil, RotateCcw } from 'lucide-react';
import {
  getSudokuConflicts,
  isSudokuSolved,
  parseSudokuGrid,
  SUDOKU_PUZZLES,
} from '../utils/gamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameSelect, playGameWin } from '../utils/sounds';

export function SudokuGame({ onBestScore }: { onBestScore: () => void }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = SUDOKU_PUZZLES[puzzleIdx];
  const initialGrid = parseSudokuGrid(puzzle.given);
  const solutionGrid = parseSudokuGrid(puzzle.solution);

  const [grid, setGrid] = useState<number[][]>(() => parseSudokuGrid(SUDOKU_PUZZLES[0].given));
  const [notes, setNotes] = useState<Record<string, number[]>>({});
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (solved) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [solved]);

  const conflicts = getSudokuConflicts(grid);

  const loadPuzzle = (idx: number) => {
    playGameSelect();
    setPuzzleIdx(idx);
    setGrid(parseSudokuGrid(SUDOKU_PUZZLES[idx].given));
    setNotes({});
    setSelected(null);
    setSeconds(0);
    setSolved(false);
  };

  const applyDigit = (num: number) => {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (initialGrid[r][c] !== 0) return;

    const key = `${r},${c}`;
    if (noteMode && num > 0) {
      setNotes((prev) => {
        const list = prev[key] ?? [];
        const next = list.includes(num) ? list.filter((x) => x !== num) : [...list, num].sort();
        return { ...prev, [key]: next };
      });
      playGameSelect();
      return;
    }

    const next = grid.map((row) => [...row]);
    next[r][c] = num;
    setGrid(next);
    if (num > 0) playGameMove(0.95);
    if (notes[key]) {
      setNotes((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
    if (isSudokuSolved(next)) {
      setSolved(true);
      playGameWin();
      if (saveGameHighScore('sudoku', Math.max(1, seconds), 'lower')) onBestScore();
    }
  };

  const giveHint = () => {
    if (!selected || solved) return;
    const [r, c] = selected;
    if (initialGrid[r][c] !== 0) return;
    applyDigit(solutionGrid[r][c]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected) return;
      if (e.key >= '1' && e.key <= '9') {
        applyDigit(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        applyDigit(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="space-y-4 max-w-[440px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {SUDOKU_PUZZLES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPuzzle(idx)}
              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                idx === puzzleIdx
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {p.difficulty}
            </button>
          ))}
        </div>

        <span className="text-xs font-semibold text-slate-600 tabular-nums">
          Time: {mins}:{secs}
        </span>
      </div>

      {solved && (
        <p role="status" className="text-center text-sm font-semibold text-emerald-700">
          Sudoku solved in {mins}:{secs}!
        </p>
      )}

      <div className="grid grid-cols-9 border-2 border-slate-800 rounded-md overflow-hidden select-none">
        {grid.map((row, r) =>
          row.map((val, c) => {
            const isFixed = initialGrid[r][c] !== 0;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const hasConflict = conflicts.has(`${r},${c}`);
            const key = `${r},${c}`;
            const cellNotes = notes[key] ?? [];
            const borderR = c === 2 || c === 5 ? 'border-r-2 border-r-slate-700' : 'border-r border-r-slate-200';
            const borderB = r === 2 || r === 5 ? 'border-b-2 border-b-slate-700' : 'border-b border-b-slate-200';
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected([r, c])}
                className={`aspect-square flex items-center justify-center text-sm sm:text-base transition-colors cursor-pointer ${borderR} ${borderB} ${
                  hasConflict
                    ? 'bg-rose-100 text-rose-700 font-bold'
                    : isSel
                      ? 'bg-sky-100 text-[#1b5a94] font-bold'
                      : isFixed
                        ? 'bg-slate-50 text-slate-900 font-bold'
                        : 'bg-white text-[#2f7ec4] font-semibold'
                }`}
              >
                {val > 0 ? (
                  val
                ) : cellNotes.length > 0 ? (
                  <span className="text-[8px] leading-tight text-slate-500 px-0.5">{cellNotes.join('')}</span>
                ) : (
                  ''
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Controls & Number Pad */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setNoteMode((n) => !n)}
          aria-pressed={noteMode}
          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
            noteMode ? 'border-[#2f7ec4] bg-sky-50 text-[#1b5a94]' : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Notes {noteMode ? 'ON' : 'OFF'}</span>
        </button>
        <button
          type="button"
          onClick={giveHint}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800 cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Hint</span>
        </button>
        <button
          type="button"
          onClick={() => applyDigit(0)}
          className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => loadPuzzle(puzzleIdx)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-9 gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => applyDigit(n)}
            className="h-10 rounded-lg border border-slate-200 bg-white hover:bg-sky-50 hover:border-[#2f7ec4] text-sm font-semibold text-slate-900 cursor-pointer"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
