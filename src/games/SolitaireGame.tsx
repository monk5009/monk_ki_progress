import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  canPlaceOnFoundation,
  canPlaceOnTableau,
  createSolitaireGame,
  isRedSuit,
  type PlayingCard,
  type SolitaireState,
  type Suit,
} from '../utils/boardGamesLogic';
import { saveGameHighScore } from '../utils/storage';
import { playGameMove, playGameSelect, playGameWin } from '../utils/sounds';

const SUIT_SYM: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
const RANK_LABEL = (r: number) => (r === 1 ? 'A' : r === 11 ? 'J' : r === 12 ? 'Q' : r === 13 ? 'K' : String(r));

type Selection =
  | { source: 'waste' }
  | { source: 'tableau'; col: number; idx: number };

export function SolitaireGame({ onBestScore }: { onBestScore: () => void }) {
  const [state, setState] = useState<SolitaireState>(() => createSolitaireGame());
  const [selected, setSelected] = useState<Selection | null>(null);
  const [moves, setMoves] = useState(0);

  const won = state.foundations.every((p) => p.length === 13);

  const restart = () => {
    playGameSelect();
    setState(createSolitaireGame());
    setSelected(null);
    setMoves(0);
  };

  const drawStock = () => {
    playGameSelect();
    setSelected(null);
    setMoves((m) => m + 1);
    setState((prev) => {
      if (prev.stock.length === 0) {
        if (prev.waste.length === 0) return prev;
        return {
          ...prev,
          stock: [...prev.waste].reverse().map((c) => ({ ...c, faceUp: false })),
          waste: [],
        };
      }
      const nextStock = [...prev.stock];
      const drawn = { ...nextStock.pop()!, faceUp: true };
      return { ...prev, stock: nextStock, waste: [...prev.waste, drawn] };
    });
  };

  const getSelectedCards = (): PlayingCard[] => {
    if (!selected) return [];
    if (selected.source === 'waste') {
      return state.waste.length > 0 ? [state.waste[state.waste.length - 1]] : [];
    }
    return state.tableau[selected.col].slice(selected.idx);
  };

  const removeSelected = (prev: SolitaireState, sel: Selection): SolitaireState => {
    if (sel.source === 'waste') {
      return { ...prev, waste: prev.waste.slice(0, -1) };
    }
    const tab = prev.tableau.map((c) => [...c]);
    tab[sel.col] = tab[sel.col].slice(0, sel.idx);
    if (tab[sel.col].length > 0 && !tab[sel.col][tab[sel.col].length - 1].faceUp) {
      tab[sel.col][tab[sel.col].length - 1] = {
        ...tab[sel.col][tab[sel.col].length - 1],
        faceUp: true,
      };
    }
    return { ...prev, tableau: tab };
  };

  const tryFoundation = (fIdx: number) => {
    const cards = getSelectedCards();
    if (!selected || cards.length !== 1) return;
    if (!canPlaceOnFoundation(cards[0], state.foundations[fIdx])) return;
    const cleared = removeSelected(state, selected);
    const foundations = cleared.foundations.map((p, i) => (i === fIdx ? [...p, cards[0]] : p));
    const next = { ...cleared, foundations };
    setState(next);
    setSelected(null);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (foundations.every((p) => p.length === 13)) {
      playGameWin();
      if (saveGameHighScore('solitaire', nextMoves, 'lower')) onBestScore();
    } else {
      playGameMove(1.25);
    }
  };

  const tryAutoFoundation = (sel: Selection, card: PlayingCard) => {
    const fIdx = state.foundations.findIndex((pile) => canPlaceOnFoundation(card, pile));
    if (fIdx < 0) return false;
    const cleared = removeSelected(state, sel);
    const foundations = cleared.foundations.map((p, i) => (i === fIdx ? [...p, card] : p));
    setState({ ...cleared, foundations });
    setSelected(null);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (foundations.every((p) => p.length === 13)) {
      playGameWin();
      if (saveGameHighScore('solitaire', nextMoves, 'lower')) onBestScore();
    } else {
      playGameMove(1.3);
    }
    return true;
  };

  const tryMoveToTableau = (colIdx: number) => {
    const cards = getSelectedCards();
    if (!selected || cards.length === 0) return;
    if (selected.source === 'tableau' && selected.col === colIdx) {
      setSelected(null);
      return;
    }
    if (!canPlaceOnTableau(cards[0], state.tableau[colIdx])) return;
    const cleared = removeSelected(state, selected);
    const tab = cleared.tableau.map((c, i) => (i === colIdx ? [...c, ...cards] : c));
    setState({ ...cleared, tableau: tab });
    setSelected(null);
    setMoves((m) => m + 1);
    playGameMove(1);
  };

  const renderCardFace = (card: PlayingCard, isSelected = false) => (
    <span
      className={`inline-flex w-full h-full flex-col justify-between rounded-md border px-1.5 py-1 text-left font-bold leading-none select-none ${
        isSelected
          ? 'border-[#2f7ec4] bg-sky-50 ring-2 ring-[#2f7ec4]/40'
          : 'border-slate-300 bg-white'
      } ${isRedSuit(card.suit) ? 'text-rose-600' : 'text-slate-900'}`}
    >
      <span className="text-[11px] sm:text-xs">{RANK_LABEL(card.rank)}{SUIT_SYM[card.suit]}</span>
      <span className="self-end text-[11px] sm:text-sm opacity-75">{SUIT_SYM[card.suit]}</span>
    </span>
  );

  const wasteTop = state.waste[state.waste.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-600 tabular-nums">
          Moves: {moves} · Click card to select, click destination (or double-click for foundation)
        </span>
        <button
          type="button"
          onClick={restart}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New deal</span>
        </button>
      </div>

      {won && (
        <p role="status" className="text-center text-base font-bold text-emerald-700">
          Congratulations! You cleared Solitaire in {moves} moves!
        </p>
      )}

      <div className="rounded-xl border border-emerald-200 bg-[#f0f7f2] p-3 sm:p-4 space-y-5">
        {/* Top Row: Stock, Waste, Foundations */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={drawStock}
            aria-label="Draw from stock"
            className="h-16 sm:h-20 rounded-md border-2 border-dashed border-slate-400 bg-sky-700 text-white text-xs font-bold flex items-center justify-center cursor-pointer hover:bg-sky-800"
          >
            {state.stock.length > 0 ? state.stock.length : '↻'}
          </button>

          <div className="h-16 sm:h-20">
            {wasteTop ? (
              <button
                type="button"
                onClick={() => setSelected(selected?.source === 'waste' ? null : { source: 'waste' })}
                onDoubleClick={() => tryAutoFoundation({ source: 'waste' }, wasteTop)}
                className="w-full h-full cursor-pointer"
              >
                {renderCardFace(wasteTop, selected?.source === 'waste')}
              </button>
            ) : (
              <div className="w-full h-full rounded-md border border-dashed border-slate-300" />
            )}
          </div>

          <div />

          {state.foundations.map((pile, fIdx) => {
            const top = pile[pile.length - 1];
            return (
              <button
                key={fIdx}
                type="button"
                onClick={() => tryFoundation(fIdx)}
                aria-label={`Foundation ${fIdx + 1}`}
                className="h-16 sm:h-20 rounded-md border border-dashed border-emerald-400 bg-white/60 flex items-center justify-center cursor-pointer"
              >
                {top ? renderCardFace(top) : <span className="text-sm font-bold text-emerald-700/50">A</span>}
              </button>
            );
          })}
        </div>

        {/* 7 Tableau Columns */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 items-start min-h-[260px]">
          {state.tableau.map((col, colIdx) => (
            <div key={colIdx} className="space-y-0">
              {col.length === 0 ? (
                <button
                  type="button"
                  onClick={() => tryMoveToTableau(colIdx)}
                  className="w-full h-16 sm:h-20 rounded-md border border-dashed border-emerald-300 bg-white/40 text-xs text-slate-400 cursor-pointer"
                >
                  K
                </button>
              ) : (
                col.map((card, cardIdx) => {
                  const isTop = cardIdx === col.length - 1;
                  const isSel =
                    selected?.source === 'tableau' &&
                    selected.col === colIdx &&
                    cardIdx >= selected.idx;
                  return (
                    <div
                      key={card.id}
                      className={cardIdx === 0 ? '' : '-mt-10 sm:-mt-12'}
                    >
                      {card.faceUp ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (selected) {
                              if (isTop && !(selected.source === 'tableau' && selected.col === colIdx)) {
                                tryMoveToTableau(colIdx);
                                return;
                              }
                            }
                            setSelected(
                              selected?.source === 'tableau' &&
                                selected.col === colIdx &&
                                selected.idx === cardIdx
                                ? null
                                : { source: 'tableau', col: colIdx, idx: cardIdx }
                            );
                          }}
                          onDoubleClick={() => {
                            if (isTop) tryAutoFoundation({ source: 'tableau', col: colIdx, idx: cardIdx }, card);
                          }}
                          className={`w-full h-16 sm:h-20 cursor-pointer relative ${isSel ? 'z-20' : 'z-10'}`}
                        >
                          {renderCardFace(card, isSel)}
                        </button>
                      ) : (
                        <div className="w-full h-14 sm:h-16 rounded-md border border-slate-500 bg-sky-800/90" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
