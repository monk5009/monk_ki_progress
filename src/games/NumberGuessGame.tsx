import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameSelect, playGameWin } from '../utils/sounds';

const RANGES = [
  { id: 'easy', label: 'Easy (1–50)', max: 50 },
  { id: 'classic', label: 'Classic (1–100)', max: 100 },
  { id: 'hard', label: 'Hard (1–500)', max: 500 },
];

export function NumberGuessGame({ onBestScore }: { onBestScore: () => void }) {
  const [maxVal, setMaxVal] = useState(100);
  const [secret, setSecret] = useState(() => Math.floor(Math.random() * 100) + 1);
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState<{ guess: number; hint: string; temp: string }[]>([]);
  const [won, setWon] = useState(false);

  const startNew = (nextMax = maxVal) => {
    playGameSelect();
    setMaxVal(nextMax);
    setSecret(Math.floor(Math.random() * nextMax) + 1);
    setInput('');
    setAttempts([]);
    setWon(false);
  };

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (won) return;
    const guess = Number.parseInt(input, 10);
    if (!Number.isFinite(guess) || guess < 1 || guess > maxVal) return;

    const diff = Math.abs(guess - secret);
    const ratio = diff / maxVal;
    const temp =
      guess === secret ? 'Exact!' : ratio <= 0.05 ? 'Very warm' : ratio <= 0.15 ? 'Warm' : 'Cool';
    const hint = guess === secret ? 'Correct!' : guess < secret ? 'Try higher ↑' : 'Try lower ↓';

    const nextAttempts = [{ guess, hint, temp }, ...attempts];
    setAttempts(nextAttempts);
    setInput('');

    if (guess === secret) {
      setWon(true);
      playGameWin();
      if (saveGameHighScore('number-guessing', nextAttempts.length, 'lower')) onBestScore();
    } else {
      playGameMove(guess < secret ? 0.9 : 1.15);
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <div className="flex flex-wrap justify-center gap-1.5">
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => startNew(r.max)}
            className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
              maxVal === r.max
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <p className="text-center text-sm text-slate-600">
        I picked a secret number between <strong className="text-slate-900">1</strong> and{' '}
        <strong className="text-slate-900">{maxVal}</strong>.
      </p>

      <form onSubmit={handleGuess} className="flex gap-2">
        <input
          type="number"
          min={1}
          max={maxVal}
          value={input}
          disabled={won}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Enter 1–${maxVal}`}
          className="h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2f7ec4]"
        />
        <button
          type="submit"
          disabled={won}
          className="rounded-lg bg-[#2f7ec4] hover:bg-[#23659f] disabled:opacity-40 px-5 text-sm font-semibold text-white cursor-pointer"
        >
          Guess
        </button>
      </form>

      {won && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center space-y-2">
          <p className="text-base font-bold text-emerald-800">
            Found {secret} in {attempts.length} {attempts.length === 1 ? 'try' : 'tries'}!
          </p>
          <button
            type="button"
            onClick={() => startNew()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Play again</span>
          </button>
        </div>
      )}

      {attempts.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50 max-h-56 overflow-y-auto text-sm">
          {attempts.map((a, idx) => (
            <li key={`${a.guess}-${idx}`} className="flex items-center justify-between px-4 py-2">
              <span className="font-mono font-semibold text-slate-900">{a.guess}</span>
              <span className="text-xs font-medium text-slate-700">{a.hint}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  a.temp === 'Exact!'
                    ? 'bg-emerald-100 text-emerald-800'
                    : a.temp === 'Very warm'
                      ? 'bg-rose-100 text-rose-700'
                      : a.temp === 'Warm'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-sky-100 text-sky-700'
                }`}
              >
                {a.temp}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
