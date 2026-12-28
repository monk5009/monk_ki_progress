import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameSelect, playGameWin } from '../utils/sounds';

const ICONS_ALL = ['☀', '★', '♪', '✿', '◆', '☂', '⚓', '☘', '✈', '⚡'];

interface CardItem {
  id: number;
  icon: string;
  matched: boolean;
}

function createDeck(pairs: number): CardItem[] {
  const chosen = ICONS_ALL.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((icon, id) => ({ id, icon, matched: false }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function MemoryMatchGame({ onBestScore }: { onBestScore: () => void }) {
  const [pairs, setPairs] = useState(8);
  const [cards, setCards] = useState<CardItem[]>(() => createDeck(8));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const allMatched = cards.every((c) => c.matched);

  useEffect(() => {
    if (allMatched && moves > 0) {
      playGameWin();
      if (saveGameHighScore('memory-match', moves, 'lower')) onBestScore();
    }
  }, [allMatched, moves, onBestScore]);

  const restart = (nextPairs = pairs) => {
    playGameSelect();
    setPairs(nextPairs);
    setCards(createDeck(nextPairs));
    setFlipped([]);
    setMoves(0);
    setLocked(false);
  };

  const flipCard = (idx: number) => {
    if (locked || cards[idx].matched || flipped.includes(idx)) return;
    playGameMove(1 + idx * 0.02);
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (cards[a].icon === cards[b].icon) {
        setCards((prev) =>
          prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
        );
        setFlipped([]);
        playGameMove(1.4);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <div className="space-y-4 max-w-[440px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { p: 8, label: '4×4 (8 pairs)' },
            { p: 10, label: '4×5 (10 pairs)' },
          ].map((opt) => (
            <button
              key={opt.p}
              type="button"
              onClick={() => restart(opt.p)}
              className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                pairs === opt.p
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => restart()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 tabular-nums">
        <span>Moves: {moves}</span>
        <span>
          Matched: {cards.filter((c) => c.matched).length / 2} / {pairs}
        </span>
      </div>

      {allMatched && (
        <p role="status" className="text-center text-sm font-semibold text-emerald-700">
          All pairs matched in {moves} moves!
        </p>
      )}

      <div className="grid grid-cols-4 gap-2.5">
        {cards.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flipCard(idx)}
              aria-label={isOpen ? card.icon : 'Hidden card'}
              className={`aspect-square rounded-xl border text-2xl sm:text-3xl flex items-center justify-center transition-all cursor-pointer select-none ${
                card.matched
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : isOpen
                    ? 'border-[#2f7ec4] bg-sky-50 text-slate-900'
                    : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-400'
              }`}
            >
              {isOpen ? card.icon : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
