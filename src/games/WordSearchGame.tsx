import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  generateWordSearch,
  getWordLineCells,
  WORD_SEARCH_THEMES,
  type WordSearchGrid,
} from '../utils/boardGamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameSelect, playGameWin } from '../utils/sounds';

const THEME_KEYS = Object.keys(WORD_SEARCH_THEMES);

export function WordSearchGame({ onBestScore }: { onBestScore: () => void }) {
  const [theme, setTheme] = useState(THEME_KEYS[0]);
  const [puzzle, setPuzzle] = useState<WordSearchGrid>(() =>
    generateWordSearch(WORD_SEARCH_THEMES[THEME_KEYS[0]], 10)
  );
  const [startCell, setStartCell] = useState<[number, number] | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundCoords, setFoundCoords] = useState<Set<string>>(() => new Set());
  const [seconds, setSeconds] = useState(0);

  const solved = foundWords.length === puzzle.words.length && puzzle.words.length > 0;

  useEffect(() => {
    if (solved) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [solved]);

  const restart = (nextTheme = theme) => {
    playGameSelect();
    setTheme(nextTheme);
    setPuzzle(generateWordSearch(WORD_SEARCH_THEMES[nextTheme], 10));
    setStartCell(null);
    setFoundWords([]);
    setFoundCoords(new Set());
    setSeconds(0);
  };

  const handleCell = (r: number, c: number) => {
    if (solved) return;
    if (!startCell) {
      setStartCell([r, c]);
      playGameSelect();
      return;
    }
    const line = getWordLineCells(startCell, [r, c]);
    setStartCell(null);
    if (!line || line.length < 2) return;
    const forward = line.map(([lr, lc]) => puzzle.grid[lr][lc]).join('');
    const backward = [...forward].reverse().join('');
    const hit = puzzle.words.find(
      (w) => !foundWords.includes(w) && (w === forward || w === backward)
    );
    if (hit) {
      const nextFound = [...foundWords, hit];
      const nextCoords = new Set(foundCoords);
      line.forEach(([lr, lc]) => nextCoords.add(`${lr},${lc}`));
      setFoundWords(nextFound);
      setFoundCoords(nextCoords);
      if (nextFound.length === puzzle.words.length) {
        playGameWin();
        if (saveGameHighScore('word-search', Math.max(1, seconds), 'lower')) onBestScore();
      } else {
        playGameMove(1.25);
      }
    } else {
      playGameMove(0.75);
    }
  };

  return (
    <div className="space-y-4 max-w-[460px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {THEME_KEYS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => restart(t)}
              className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                theme === t ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white' : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => restart()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New grid</span>
        </button>
      </div>

      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
        <span>Found: {foundWords.length} / {puzzle.words.length}</span>
        <span>Time: {seconds}s</span>
      </div>

      {solved && (
        <p role="status" className="text-center text-sm font-semibold text-emerald-700">
          All words found in {seconds}s!
        </p>
      )}

      <p className="text-center text-xs text-slate-500">
        {startCell
          ? 'Now click the last letter of the word in a straight line.'
          : 'Click the first letter, then click the last letter of any word.'}
      </p>

      <div className="grid grid-cols-10 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-2 select-none">
        {puzzle.grid.map((row, r) =>
          row.map((letter, c) => {
            const isStart = startCell?.[0] === r && startCell?.[1] === c;
            const isFound = foundCoords.has(`${r},${c}`);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCell(r, c)}
                className={`aspect-square rounded font-mono text-sm font-bold flex items-center justify-center transition-colors cursor-pointer ${
                  isStart
                    ? 'bg-[#2f7ec4] text-white'
                    : isFound
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-white text-slate-800 hover:bg-sky-50 border border-slate-200/70'
                }`}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-2 pt-1">
        {puzzle.words.map((word) => {
          const done = foundWords.includes(word);
          return (
            <span
              key={word}
              className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                done
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 line-through'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
}
