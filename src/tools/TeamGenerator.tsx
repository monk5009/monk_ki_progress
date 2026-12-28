import { useEffect, useState } from 'react';
import { Copy, Shuffle, Users } from 'lucide-react';
import { shuffleArray, splitIntoTeams } from '../utils/utilityLogic';
import { playClick, playCopy, playWhoosh, playWin, unlockAudio } from '../utils/sounds';

const SAMPLE_NAMES = ['Aarav', 'Maya', 'Noah', 'Priya', 'Liam', 'Zoe', 'Karan', 'Sofia', 'Leo', 'Anaya'].join('\n');

export function TeamGenerator({ onShareParamsChange }: { onShareParamsChange?: (p: string) => void } = {}) {
  const [rawNames, setRawNames] = useState(() => {
    try {
      const s = new URLSearchParams(window.location.search).get('names');
      if (s) return s.split('|').filter(Boolean).join('\n');
    } catch {
      // ignore
    }
    return SAMPLE_NAMES;
  });
  const [teamCount, setTeamCount] = useState(() => {
    try {
      const k = Number(new URLSearchParams(window.location.search).get('k'));
      if (Number.isFinite(k) && k >= 2 && k <= 12) return k;
    } catch {
      // ignore
    }
    return 2;
  });
  const [teams, setTeams] = useState<string[][]>([]);
  const [shuffledOrder, setShuffledOrder] = useState<string[]>([]);
  const [drawnLot, setDrawnLot] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!onShareParamsChange) return;
    const names = rawNames
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 60);
    onShareParamsChange(`names=${encodeURIComponent(names.join('|'))}&k=${teamCount}`);
  }, [rawNames, teamCount, onShareParamsChange]);

  const getNames = () =>
    rawNames
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSplit = () => {
    const names = getNames();
    if (names.length < 2) return;
    unlockAudio();
    playWhoosh();
    setDrawnLot(null);
    setShuffledOrder([]);
    setTeams(splitIntoTeams(names, teamCount));
  };

  const handleShuffle = () => {
    const names = getNames();
    if (names.length === 0) return;
    unlockAudio();
    playWhoosh();
    setDrawnLot(null);
    setTeams([]);
    setShuffledOrder(shuffleArray(names));
  };

  const handleDrawOne = () => {
    const names = getNames();
    if (names.length === 0) return;
    unlockAudio();
    playWin();
    const pick = names[Math.floor(Math.random() * names.length)];
    setDrawnLot(pick);
  };

  const copyResults = async () => {
    let text = '';
    if (teams.length > 0) {
      text = teams.map((members, i) => `Team ${i + 1}: ${members.join(', ')}`).join('\n');
    } else if (shuffledOrder.length > 0) {
      text = shuffledOrder.map((n, i) => `${i + 1}. ${n}`).join('\n');
    } else if (drawnLot) {
      text = drawnLot;
    }
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      playCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-3">
        <label htmlFor="team-names" className="block text-xs font-semibold text-slate-700">
          Names / Items (one per line · {getNames().length} total)
        </label>
        <textarea
          id="team-names"
          rows={10}
          value={rawNames}
          onChange={(e) => setRawNames(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 leading-relaxed"
        />

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <span>Teams:</span>
            <input
              type="number"
              min={2}
              max={12}
              value={teamCount}
              onChange={(e) => setTeamCount(Math.max(2, Math.min(12, Number(e.target.value) || 2)))}
              className="h-9 w-16 rounded-md border border-slate-300 bg-white px-2 text-center text-sm font-semibold tabular-nums"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              playClick();
              setRawNames(SAMPLE_NAMES);
            }}
            className="text-xs font-medium text-[#2f7ec4] hover:underline"
          >
            Reset sample
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSplit}
            className="kova-press inline-flex items-center gap-1.5 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-4 py-2 text-sm font-semibold text-white"
          >
            <Users className="w-4 h-4" />
            Make Teams
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="kova-press inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
          >
            <Shuffle className="w-4 h-4" />
            Shuffle Order
          </button>
          <button
            type="button"
            onClick={handleDrawOne}
            className="kova-press rounded-lg border border-[#c9dcf0] bg-[#f4f9ff] hover:bg-[#e5f1fd] px-4 py-2 text-sm font-medium text-[#2f7ec4]"
          >
            Draw 1 Lot
          </button>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Results</h3>
          {(teams.length > 0 || shuffledOrder.length > 0 || drawnLot) && (
            <button
              type="button"
              onClick={() => void copyResults()}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2f7ec4] hover:underline"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy results'}
            </button>
          )}
        </div>

        {drawnLot && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center space-y-1">
            <p className="text-xs font-medium text-amber-700">Selected lot</p>
            <p className="text-3xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
              {drawnLot}
            </p>
          </div>
        )}

        {teams.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {teams.map((members, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <p className="text-xs font-semibold text-[#2f7ec4] mb-2">
                  Team {idx + 1} ({members.length})
                </p>
                <ul className="space-y-1 text-sm text-slate-800">
                  {members.map((m, mi) => (
                    <li key={`${m}-${mi}`} className="rounded bg-white px-2.5 py-1 border border-slate-200/80">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {shuffledOrder.length > 0 && (
          <ol className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5 text-sm text-slate-800">
            {shuffledOrder.map((name, idx) => (
              <li key={`${name}-${idx}`} className="flex items-center gap-2 rounded bg-white px-3 py-1.5 border border-slate-200/80">
                <span className="w-6 text-xs font-semibold text-[#2f7ec4] tabular-nums">{idx + 1}.</span>
                <span>{name}</span>
              </li>
            ))}
          </ol>
        )}

        {teams.length === 0 && shuffledOrder.length === 0 && !drawnLot && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/40 p-10 text-center text-sm text-slate-500">
            Click &ldquo;Make Teams&rdquo;, &ldquo;Shuffle Order&rdquo;, or &ldquo;Draw 1 Lot&rdquo; to generate results.
          </div>
        )}
      </div>
    </div>
  );
}
