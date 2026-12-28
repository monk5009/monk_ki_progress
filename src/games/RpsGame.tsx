import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameOver, playGameSelect, playGameWin } from '../utils/sounds';

type Choice = 'rock' | 'paper' | 'scissors';

const CHOICES: { id: Choice; label: string; symbol: string; key: string }[] = [
  { id: 'rock', label: 'Rock', symbol: '✊', key: 'R' },
  { id: 'paper', label: 'Paper', symbol: '✋', key: 'P' },
  { id: 'scissors', label: 'Scissors', symbol: '✌', key: 'S' },
];

function getWinner(user: Choice, cpu: Choice): 'win' | 'lose' | 'draw' {
  if (user === cpu) return 'draw';
  if (
    (user === 'rock' && cpu === 'scissors') ||
    (user === 'paper' && cpu === 'rock') ||
    (user === 'scissors' && cpu === 'paper')
  ) {
    return 'win';
  }
  return 'lose';
}

export function RpsGame({ onBestScore }: { onBestScore: () => void }) {
  const [bestOf5, setBestOf5] = useState(false);
  const [lastRound, setLastRound] = useState<{
    user: Choice;
    cpu: Choice;
    outcome: 'win' | 'lose' | 'draw';
  } | null>(null);
  const [stats, setStats] = useState({ win: 0, lose: 0, draw: 0, streak: 0 });

  const matchOver = bestOf5 && (stats.win >= 3 || stats.lose >= 3);

  const play = (choice: Choice) => {
    if (matchOver) return;
    const cpu = CHOICES[Math.floor(Math.random() * 3)].id;
    const outcome = getWinner(choice, cpu);
    setLastRound({ user: choice, cpu, outcome });
    setStats((prev) => {
      const nextStreak = outcome === 'win' ? prev.streak + 1 : outcome === 'lose' ? 0 : prev.streak;
      if (outcome === 'win') {
        playGameWin();
        if (saveGameHighScore('rock-paper-scissors', nextStreak, 'higher')) onBestScore();
      } else if (outcome === 'lose') {
        playGameOver();
      } else {
        playGameMove(1);
      }
      return {
        win: prev.win + (outcome === 'win' ? 1 : 0),
        lose: prev.lose + (outcome === 'lose' ? 1 : 0),
        draw: prev.draw + (outcome === 'draw' ? 1 : 0),
        streak: nextStreak,
      };
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (k === 'r') play('rock');
      else if (k === 'p') play('paper');
      else if (k === 's') play('scissors');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const reset = (nextBestOf5 = bestOf5) => {
    playGameSelect();
    setBestOf5(nextBestOf5);
    setStats({ win: 0, lose: 0, draw: 0, streak: 0 });
    setLastRound(null);
  };

  return (
    <div className="space-y-5 max-w-md mx-auto text-center">
      <div className="flex justify-center gap-2">
        {[
          { id: false, label: 'Endless' },
          { id: true, label: 'Best of 5' },
        ].map((m) => (
          <button
            key={String(m.id)}
            type="button"
            onClick={() => reset(m.id)}
            className={`rounded-full border px-3.5 py-1 text-xs font-medium cursor-pointer ${
              bestOf5 === m.id
                ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs font-semibold tabular-nums">
        <div className="text-emerald-700">Wins: {stats.win}</div>
        <div className="text-slate-600">Draws: {stats.draw}</div>
        <div className="text-rose-600">Losses: {stats.lose}</div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 min-h-[130px] flex flex-col items-center justify-center gap-2">
        {lastRound ? (
          <>
            <div className="flex items-center justify-center gap-8 text-4xl">
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1">You</p>
                <span>{CHOICES.find((c) => c.id === lastRound.user)?.symbol}</span>
              </div>
              <span className="text-sm font-bold text-slate-400">vs</span>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 mb-1">Bot</p>
                <span>{CHOICES.find((c) => c.id === lastRound.cpu)?.symbol}</span>
              </div>
            </div>
            <p
              role="status"
              className={`text-sm font-bold mt-1 ${
                lastRound.outcome === 'win'
                  ? 'text-emerald-700'
                  : lastRound.outcome === 'lose'
                    ? 'text-rose-600'
                    : 'text-slate-600'
              }`}
            >
              {matchOver
                ? stats.win >= 3
                  ? 'Match Won! You beat the bot.'
                  : 'Match Lost. Try again!'
                : lastRound.outcome === 'win'
                  ? 'You won this round!'
                  : lastRound.outcome === 'lose'
                    ? 'Bot won this round.'
                    : 'Draw! Go again.'}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-500">Choose Rock, Paper, or Scissors below.</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {CHOICES.map((choice) => (
          <button
            key={choice.id}
            type="button"
            disabled={matchOver}
            onClick={() => play(choice.id)}
            className="rounded-xl border border-slate-200 bg-white hover:bg-sky-50 hover:border-[#2f7ec4] disabled:opacity-40 py-4 px-2 flex flex-col items-center gap-1 transition-colors cursor-pointer"
          >
            <span className="text-3xl">{choice.symbol}</span>
            <span className="text-xs font-semibold text-slate-800">{choice.label}</span>
            <span className="text-[10px] text-slate-400">Key: {choice.key}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => reset()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Reset score</span>
      </button>
    </div>
  );
}
