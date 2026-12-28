import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { playClick, playScoreChime, unlockAudio } from '../utils/sounds';

interface TeamScore {
  id: string;
  name: string;
  score: number;
  color: string;
}

const INITIAL_TEAMS: TeamScore[] = [
  { id: 'home', name: 'Team A', score: 0, color: '#2f7ec4' },
  { id: 'away', name: 'Team B', score: 0, color: '#059669' },
];

function loadInitialTeams(): TeamScore[] {
  try {
    const raw = new URLSearchParams(window.location.search).get('teams');
    if (raw) {
      const palette = ['#2f7ec4', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];
      const parsed = raw
        .split('|')
        .map((chunk, idx) => {
          const [nameRaw, scoreRaw] = chunk.split(':');
          return {
            id: `t-${idx}`,
            name: (nameRaw || `Team ${idx + 1}`).slice(0, 30),
            score: Math.max(0, parseInt(scoreRaw || '0', 10) || 0),
            color: palette[idx % palette.length],
          };
        })
        .slice(0, 6);
      if (parsed.length >= 2) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_TEAMS;
}

export function ScoreboardTool({ onShareParamsChange }: { onShareParamsChange?: (p: string) => void } = {}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [teams, setTeams] = useState<TeamScore[]>(() => loadInitialTeams());
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    if (!onShareParamsChange) return;
    const serialized = teams.map((t) => `${t.name.replace(/[|:]/g, ' ')}:${t.score}`).join('|');
    onShareParamsChange(`teams=${encodeURIComponent(serialized)}`);
  }, [teams, onShareParamsChange]);

  const changeScore = (id: string, delta: number) => {
    unlockAudio();
    playScoreChime(delta > 0);
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, score: Math.max(0, t.score + delta) } : t))
    );
  };

  const renameTeam = (id: string, name: string) => {
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, name } : t)));
  };

  const addTeam = () => {
    if (teams.length >= 6) return;
    playClick();
    const palette = ['#d97706', '#dc2626', '#7c3aed', '#0891b2'];
    setTeams((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        name: `Team ${String.fromCharCode(65 + prev.length)}`,
        score: 0,
        color: palette[prev.length % palette.length],
      },
    ]);
  };

  const toggleFs = async () => {
    playClick();
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
        setIsFs(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFs(false);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addTeam}
            disabled={teams.length >= 6}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            + Add team
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTeams((prev) => prev.map((t) => ({ ...t, score: 0 })));
            }}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset scores
          </button>
        </div>

        <button
          type="button"
          onClick={() => void toggleFs()}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          {isFs ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          Full screen
        </button>
      </div>

      <div
        ref={stageRef}
        className={`grid grid-cols-1 ${
          teams.length <= 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
        } gap-4 bg-[#f8fafc] p-4 rounded-xl border border-slate-200`}
      >
        {teams.map((team) => (
          <div
            key={team.id}
            className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            style={{ borderTopWidth: '4px', borderTopColor: team.color }}
          >
            <input
              type="text"
              value={team.name}
              onChange={(e) => renameTeam(team.id, e.target.value)}
              aria-label="Team name"
              className="w-full text-center text-lg font-semibold text-slate-800 bg-transparent border-b border-transparent focus:border-slate-300 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => changeScore(team.id, 1)}
              className="kova-press select-none text-7xl sm:text-8xl font-bold tabular-nums leading-none"
              style={{ color: team.color, fontFamily: 'var(--font-display)' }}
              title="Click to add 1 point"
            >
              {team.score}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeScore(team.id, -1)}
                aria-label={`Decrease ${team.name} score`}
                className="kova-press inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => changeScore(team.id, 1)}
                aria-label={`Increase ${team.name} score`}
                className="kova-press inline-flex h-10 px-5 items-center justify-center rounded-lg text-white font-semibold"
                style={{ backgroundColor: team.color }}
              >
                <Plus className="w-4 h-4 mr-1" />1
              </button>
              <button
                type="button"
                onClick={() => changeScore(team.id, 2)}
                className="kova-press inline-flex h-10 px-3 items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
              >
                +2
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
