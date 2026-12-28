import { useEffect, useState } from 'react';
import { Lightbulb, RotateCcw, Shuffle } from 'lucide-react';
import {
  createMahjongBoard,
  findMahjongPairHint,
  isMahjongTileFree,
  type MahjongTile,
} from '../utils/boardGamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameSelect, playGameWin } from '../utils/sounds';

export function MahjongSolitaireGame({ onBestScore }: { onBestScore: () => void }) {
  const [tiles, setTiles] = useState<MahjongTile[]>(() => createMahjongBoard());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hintIds, setHintIds] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(0);

  const remaining = tiles.filter((t) => !t.removed).length;
  const won = remaining === 0;
  const hintAvailable = findMahjongPairHint(tiles);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [won]);

  const restart = () => {
    playGameSelect();
    setTiles(createMahjongBoard());
    setSelectedId(null);
    setHintIds([]);
    setSeconds(0);
  };

  const shuffleRemaining = () => {
    playGameSelect();
    setTiles((prev) => {
      const activeIdx = prev.map((t, i) => (!t.removed ? i : -1)).filter((i) => i >= 0);
      const payloads = activeIdx.map((i) => ({
        symbol: prev[i].symbol,
        label: prev[i].label,
        color: prev[i].color,
      }));
      for (let i = payloads.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [payloads[i], payloads[j]] = [payloads[j], payloads[i]];
      }
      const next = prev.map((t) => ({ ...t }));
      activeIdx.forEach((tileIdx, k) => {
        next[tileIdx] = { ...next[tileIdx], ...payloads[k] };
      });
      return next;
    });
    setSelectedId(null);
    setHintIds([]);
  };

  const showHint = () => {
    const pair = findMahjongPairHint(tiles);
    if (pair) {
      setHintIds([pair[0], pair[1]]);
      playGameSelect();
    }
  };

  const handleTile = (tile: MahjongTile) => {
    if (!isMahjongTileFree(tiles, tile)) return;
    setHintIds([]);
    if (selectedId === tile.id) {
      setSelectedId(null);
      return;
    }
    if (!selectedId) {
      setSelectedId(tile.id);
      playGameSelect();
      return;
    }
    const first = tiles.find((t) => t.id === selectedId);
    if (first && first.symbol === tile.symbol) {
      const next = tiles.map((t) =>
        t.id === first.id || t.id === tile.id ? { ...t, removed: true } : t
      );
      setTiles(next);
      setSelectedId(null);
      if (next.every((t) => t.removed)) {
        playGameWin();
        if (saveGameHighScore('mahjong-solitaire', Math.max(1, seconds), 'lower')) onBestScore();
      } else {
        playGameMove(1.25);
      }
    } else {
      setSelectedId(tile.id);
      playGameSelect();
    }
  };

  // Group coordinates into clean absolute board
  const CELL_W = 54;
  const CELL_H = 66;
  const BOARD_W = 6 * CELL_W + 24;
  const BOARD_H = 4 * CELL_H + 24;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-600 tabular-nums">
          Tiles left: {remaining} · Time: {seconds}s
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={showHint}
            disabled={!hintAvailable}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 px-3 py-1.5 font-medium text-amber-800 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Hint</span>
          </button>
          <button
            type="button"
            onClick={shuffleRemaining}
            disabled={remaining === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 font-medium text-slate-700 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 font-medium text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New board</span>
          </button>
        </div>
      </div>

      {won && (
        <p role="status" className="text-center text-base font-bold text-emerald-700">
          Board cleared in {seconds}s!
        </p>
      )}
      {!won && !hintAvailable && (
        <p role="status" className="text-center text-xs font-semibold text-amber-700">
          No free pairs left — click Shuffle to keep playing!
        </p>
      )}

      <div className="overflow-x-auto pb-2">
        <div
          className="relative mx-auto rounded-xl border border-emerald-200 bg-[#edf5ef]"
          style={{ width: `${BOARD_W}px`, height: `${BOARD_H}px` }}
        >
          {tiles
            .filter((t) => !t.removed)
            .sort((a, b) => a.layer - b.layer)
            .map((tile) => {
              const free = isMahjongTileFree(tiles, tile);
              const isSel = selectedId === tile.id;
              const isHint = hintIds.includes(tile.id);
              const left = 12 + tile.col * CELL_W - tile.layer * 4;
              const top = 12 + tile.row * CELL_H - tile.layer * 6;
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={!free}
                  onClick={() => handleTile(tile)}
                  aria-label={`${tile.label} tile, layer ${tile.layer + 1}${free ? ', free' : ', blocked'}`}
                  style={{
                    left: `${left}px`,
                    top: `${top}px`,
                    width: '48px',
                    height: '60px',
                    zIndex: tile.layer * 10 + tile.row,
                  }}
                  className={`absolute rounded-lg border-2 flex flex-col items-center justify-center transition-all select-none ${
                    isSel
                      ? 'border-[#2f7ec4] bg-sky-50 ring-2 ring-[#2f7ec4]/40 cursor-pointer'
                      : isHint
                        ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300 cursor-pointer'
                        : free
                          ? 'border-slate-300 bg-white shadow-[2px_4px_0_rgba(15,23,42,0.12)] hover:-translate-y-0.5 cursor-pointer'
                          : 'border-slate-300/80 bg-[#e9edf2] shadow-[2px_3px_0_rgba(15,23,42,0.08)] cursor-not-allowed'
                  }`}
                >
                  <span className="text-xl font-bold leading-none" style={{ color: tile.color }}>
                    {tile.symbol}
                  </span>
                  <span className="text-[9px] font-medium text-slate-500 mt-1">{tile.label}</span>
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
