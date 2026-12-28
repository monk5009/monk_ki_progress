import { useEffect, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import { playClick } from '../utils/sounds';

export function TextToSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [text, setText] = useState('Hello! Welcome to Kova. Type anything here and press Speak to listen right in your browser.');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoice) {
        setSelectedVoice(list[0].voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [supported, selectedVoice]);

  const speak = () => {
    if (!supported || !text.trim()) return;
    playClick();
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const v = voices.find((item) => item.voiceURI === selectedVoice);
    if (v) utter.voice = v;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const stop = () => {
    if (!supported) return;
    playClick();
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  if (!supported) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        Your browser does not support built-in Speech Synthesis. Try Chrome, Edge, or Safari on desktop or mobile.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type text to read aloud..."
        className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 leading-relaxed"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <label className="space-y-1 text-xs font-medium text-slate-700">
          <span>Voice</span>
          <select
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
          >
            {voices.length === 0 && <option value="">Default browser voice</option>}
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-700">
          <span>Speed ({rate.toFixed(1)}×)</span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full accent-[#2f7ec4]"
          />
        </label>

        <label className="space-y-1 text-xs font-medium text-slate-700">
          <span>Pitch ({pitch.toFixed(1)})</span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            className="w-full accent-[#2f7ec4]"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={speak}
          className="kova-press inline-flex items-center gap-2 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-6 py-2.5 text-sm font-semibold text-white"
        >
          {speaking ? <Volume2 className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4" />}
          {speaking ? 'Speaking…' : 'Speak'}
        </button>
        <button
          type="button"
          onClick={stop}
          className="kova-press inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700"
        >
          <Square className="w-3.5 h-3.5" />
          Stop
        </button>
      </div>
    </div>
  );
}
