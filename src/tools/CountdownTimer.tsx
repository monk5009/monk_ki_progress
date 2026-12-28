import { useEffect, useState } from 'react';
import { Bell, Pause, Play, RotateCcw } from 'lucide-react';
import { playAlarm, playClick, unlockAudio } from '../utils/sounds';

const PRESETS = [
  { label: '1 min', secs: 60 },
  { label: '3 min', secs: 180 },
  { label: '5 min', secs: 300 },
  { label: '10 min', secs: 600 },
  { label: '15 min', secs: 900 },
  { label: '30 min', secs: 1800 },
];

export function CountdownTimer() {
  const [mode, setMode] = useState<'timer' | 'alarm'>('timer');
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  // Alarm state
  const [alarmTime, setAlarmTime] = useState('07:30');
  const [alarmArmed, setAlarmArmed] = useState(false);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [nowText, setNowText] = useState(() => new Date().toLocaleTimeString([], { hour12: false }));

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDone(true);
          playAlarm();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setNowText(now.toLocaleTimeString([], { hour12: false }));
      if (alarmArmed) {
        const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (hhmm === alarmTime && now.getSeconds() === 0) {
          setAlarmArmed(false);
          setAlarmRinging(true);
          playAlarm();
        }
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [alarmArmed, alarmTime]);

  const applyInputs = (h: number, m: number, s: number) => {
    setHours(h);
    setMinutes(m);
    setSeconds(s);
    setRemaining(h * 3600 + m * 60 + s);
    setRunning(false);
    setDone(false);
  };

  const hh = String(Math.floor(remaining / 3600)).padStart(2, '0');
  const mm = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => {
            playClick();
            setMode('timer');
          }}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium ${
            mode === 'timer' ? 'bg-[#2f7ec4] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Countdown Timer
        </button>
        <button
          type="button"
          onClick={() => {
            playClick();
            setMode('alarm');
          }}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium ${
            mode === 'alarm' ? 'bg-[#2f7ec4] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Alarm Clock
        </button>
      </div>

      {mode === 'timer' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  playClick();
                  applyInputs(0, Math.floor(p.secs / 60), p.secs % 60);
                }}
                className="kova-press rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 hover:border-[#2f7ec4] hover:text-[#2f7ec4]"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            className={`rounded-xl border p-8 text-center transition-colors ${
              done ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <p className="text-5xl sm:text-7xl font-bold tracking-tight text-slate-900 tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
              {hh}:{mm}:{ss}
            </p>
            {done && (
              <p className="mt-2 text-sm font-semibold text-emerald-700">Time is up! Gentle chime played.</p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  playClick();
                  setDone(false);
                  if (remaining === 0) setRemaining(hours * 3600 + minutes * 60 + seconds || 60);
                  setRunning((r) => !r);
                }}
                className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-6 py-2.5 text-sm font-semibold text-white"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{running ? 'Pause' : 'Start'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  applyInputs(hours, minutes, seconds);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  playAlarm();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Bell className="w-4 h-4" />
                Test chime
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            {[
              { label: 'Hours', value: hours, max: 23, set: (v: number) => applyInputs(v, minutes, seconds) },
              { label: 'Minutes', value: minutes, max: 59, set: (v: number) => applyInputs(hours, v, seconds) },
              { label: 'Seconds', value: seconds, max: 59, set: (v: number) => applyInputs(hours, minutes, v) },
            ].map((field) => (
              <label key={field.label} className="space-y-1 text-center text-xs font-medium text-slate-600">
                <span>{field.label}</span>
                <input
                  type="number"
                  min={0}
                  max={field.max}
                  value={field.value}
                  onChange={(e) => field.set(Math.max(0, Math.min(field.max, Number(e.target.value) || 0)))}
                  className="w-full h-11 rounded-lg border border-slate-300 bg-white text-center text-lg font-semibold text-slate-900 tabular-nums"
                />
              </label>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-8 text-center space-y-5">
          <p className="text-xs font-medium text-slate-500">Current device time</p>
          <p className="text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums">{nowText}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <input
              type="time"
              value={alarmTime}
              onChange={(e) => setAlarmTime(e.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-4 text-lg font-semibold text-slate-900"
            />
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                playClick();
                setAlarmRinging(false);
                setAlarmArmed((a) => !a);
              }}
              className={`kova-press rounded-lg px-6 py-2.5 text-sm font-semibold text-white ${
                alarmArmed ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#2f7ec4] hover:bg-[#2166a6]'
              }`}
            >
              {alarmArmed ? 'Cancel alarm' : 'Set alarm'}
            </button>
          </div>
          {alarmArmed && (
            <p className="text-xs font-medium text-amber-700">
              Alarm armed for {alarmTime}. Keep this tab open to hear the chime.
            </p>
          )}
          {alarmRinging && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-emerald-700">Alarm ringing for {alarmTime}!</p>
              <button
                type="button"
                onClick={() => setAlarmRinging(false)}
                className="rounded-lg border border-emerald-300 bg-white px-4 py-1.5 text-xs font-semibold text-emerald-700"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
