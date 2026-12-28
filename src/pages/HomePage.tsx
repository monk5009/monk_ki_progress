import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Disc3,
  Gamepad2,
  Hash,
  Heart,
  History,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { LanguageCode, ToolDefinition } from '../types/registry';
import { IMPLEMENTED_GAMES } from '../data/games';
import { SuiteThumbnail } from '../components/SuiteThumbnails';
import { attachCardTilt, useGsapStagger } from '../hooks/useGsapReveal';
import { playClick, playCoin, playDice, playPop } from '../utils/sounds';

interface HomePageProps {
  allTools: ToolDefinition[];
  implementedTools: ToolDefinition[];
  favorites: string[];
  recents: string[];
  language: LanguageCode;
  onToggleFavorite: (toolId: string) => void;
  onNavigate: (path: string) => void;
  onRequestMissingTool: (query: string) => void;
}

type FilterKey =
  | 'all'
  | 'random'
  | 'time'
  | 'text'
  | 'measurement'
  | 'media'
  | 'calculators'
  | 'classroom'
  | 'developer';

interface FilterDef {
  id: FilterKey;
  label: string;
}

const FILTER_DEFS: FilterDef[] = [
  { id: 'all', label: 'All' },
  { id: 'classroom', label: 'Classroom' },
  { id: 'random', label: 'Random' },
  { id: 'time', label: 'Time & Date' },
  { id: 'text', label: 'Text & Emoji' },
  { id: 'measurement', label: 'Measure' },
  { id: 'media', label: 'Image & PDF' },
  { id: 'calculators', label: 'Calculators' },
  { id: 'developer', label: 'Dev & Screen' },
];

interface GroupStyle {
  label: string;
  dot: string;
  activeBg: string;
  activeText: string;
  softBg: string;
  softBorder: string;
  softText: string;
  hoverBorder: string;
  chipBg: string;
  chipBorder: string;
  chipText: string;
}

const GROUP_STYLES: Record<FilterKey, GroupStyle> = {
  all: {
    label: 'All',
    dot: '#2563eb',
    activeBg: '#2563eb',
    activeText: '#ffffff',
    softBg: '#eff6ff',
    softBorder: '#bfdbfe',
    softText: '#1d4ed8',
    hoverBorder: '#93c5fd',
    chipBg: '#eff6ff',
    chipBorder: '#c9dcf0',
    chipText: '#1d4ed8',
  },
  classroom: {
    label: 'Classroom',
    dot: '#10b981',
    activeBg: '#059669',
    activeText: '#ffffff',
    softBg: '#ecfdf5',
    softBorder: '#a7f3d0',
    softText: '#047857',
    hoverBorder: '#6ee7b7',
    chipBg: '#ecfdf5',
    chipBorder: '#b7ebd4',
    chipText: '#047857',
  },
  random: {
    label: 'Random',
    dot: '#f59e0b',
    activeBg: '#d97706',
    activeText: '#ffffff',
    softBg: '#fffbeb',
    softBorder: '#fde68a',
    softText: '#b45309',
    hoverBorder: '#fcd34d',
    chipBg: '#fffbeb',
    chipBorder: '#f7dfa0',
    chipText: '#b45309',
  },
  time: {
    label: 'Time',
    dot: '#0ea5e9',
    activeBg: '#0284c7',
    activeText: '#ffffff',
    softBg: '#f0f9ff',
    softBorder: '#bae6fd',
    softText: '#0369a1',
    hoverBorder: '#7dd3fc',
    chipBg: '#f0f9ff',
    chipBorder: '#b9e2fb',
    chipText: '#0369a1',
  },
  text: {
    label: 'Text',
    dot: '#f43f5e',
    activeBg: '#e11d48',
    activeText: '#ffffff',
    softBg: '#fff1f2',
    softBorder: '#fecdd3',
    softText: '#be123c',
    hoverBorder: '#fda4af',
    chipBg: '#fff1f2',
    chipBorder: '#f9c7cf',
    chipText: '#be123c',
  },
  measurement: {
    label: 'Measure',
    dot: '#14b8a6',
    activeBg: '#0d9488',
    activeText: '#ffffff',
    softBg: '#f0fdfa',
    softBorder: '#99f6e4',
    softText: '#0f766e',
    hoverBorder: '#5eead4',
    chipBg: '#f0fdfa',
    chipBorder: '#a8f0e3',
    chipText: '#0f766e',
  },
  media: {
    label: 'Media',
    dot: '#8b5cf6',
    activeBg: '#7c3aed',
    activeText: '#ffffff',
    softBg: '#f5f3ff',
    softBorder: '#ddd6fe',
    softText: '#6d28d9',
    hoverBorder: '#c4b5fd',
    chipBg: '#f5f3ff',
    chipBorder: '#d8cef9',
    chipText: '#6d28d9',
  },
  calculators: {
    label: 'Math',
    dot: '#6366f1',
    activeBg: '#4f46e5',
    activeText: '#ffffff',
    softBg: '#eef2ff',
    softBorder: '#c7d2fe',
    softText: '#4338ca',
    hoverBorder: '#a5b4fc',
    chipBg: '#eef2ff',
    chipBorder: '#c9d4fc',
    chipText: '#4338ca',
  },
  developer: {
    label: 'Dev',
    dot: '#06b6d4',
    activeBg: '#0891b2',
    activeText: '#ffffff',
    softBg: '#ecfeff',
    softBorder: '#a5f3fc',
    softText: '#0e7490',
    hoverBorder: '#67e8f9',
    chipBg: '#ecfeff',
    chipBorder: '#b2eef6',
    chipText: '#0e7490',
  },
};

const DIE_PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

function MiniDieFace({ value }: { value: number }) {
  const pips = DIE_PIPS[value] ?? DIE_PIPS[6];
  return (
    <svg viewBox="0 0 100 100" className="w-11 h-11" aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="22" fill="#ffffff" stroke="#e2e8f0" strokeWidth="4" />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="9"
          fill={value === 1 || value === 6 ? '#e11d48' : '#1e293b'}
        />
      ))}
    </svg>
  );
}

function getGameMonogram(id: string, name: string): string {
  const custom: Record<string, string> = {
    '2048': '2K',
    chess: 'CS',
    checkers: 'CK',
    'tic-tac-toe': 'XO',
    minesweeper: 'MS',
    'mahjong-solitaire': 'MJ',
  };
  if (custom[id]) return custom[id];
  const cleaned = name.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
  const parts = cleaned.split(/[\s-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

interface QuickChip {
  label: string;
  path: string;
}

interface DirectoryEntry {
  id: string;
  group: Exclude<FilterKey, 'all'>;
  thumb: string;
  title: string;
  path: string;
  description?: string;
  chips?: QuickChip[];
}

const DIRECTORY_ENTRIES: DirectoryEntry[] = [
  {
    id: 'wheel',
    group: 'random',
    thumb: 'wheel',
    title: 'Spin Wheel · Roulette',
    path: '/wheel',
    description:
      'Sometimes it is hard to decide. Add your choices and spin the wheel with crisp wooden tick sounds, winner chime, and keyboard shortcuts.',
  },
  {
    id: 'led-banner',
    group: 'classroom',
    thumb: 'led-banner',
    title: 'LED Banner Online',
    path: '/led-banner',
    description:
      'Fullscreen scrolling marquee sign with custom colors, speed slider, blink effect, mirror mode, and tap-to-pause.',
  },
  {
    id: 'whiteboard',
    group: 'classroom',
    thumb: 'whiteboard',
    title: 'Online Whiteboard',
    path: '/whiteboard',
    description:
      'A calm free whiteboard and chalkboard with no sign-up. Sketch with marker or chalk, go full screen on a projector, and save as PNG.',
  },
  {
    id: 'scoreboard',
    group: 'classroom',
    thumb: 'scoreboard',
    title: 'Scoreboard',
    path: '/scoreboard',
    description:
      'Simple multi-team score keeper with big tactile +/− buttons, editable team names, chime sound, and full screen display.',
  },
  {
    id: 'flip-clock',
    group: 'time',
    thumb: 'flip-clock',
    title: 'Flip Clock Online',
    path: '/flip-clock',
    description:
      'Turn any laptop, tablet, or phone into a chill split-flap desk clock. Hide seconds, toggle 24-hour mode, add a soft tick, or go full screen.',
  },
  {
    id: 'analog-clock',
    group: 'time',
    thumb: 'analog-clock',
    title: 'Analog Clock',
    path: '/analog-clock',
    description:
      'Classic wall clock with smooth sweeping or ticking second hand, three calm dial themes, live date, and optional soft tick sound.',
  },
  {
    id: 'digital-clock',
    group: 'time',
    thumb: 'digital-clock',
    title: 'Digital Standby Clock',
    path: '/digital-clock',
    description:
      'Big clean desk clock paired with a mini month calendar and editable personal focus note—ideal as a chill second-screen display.',
  },
  {
    id: 'countdown-timer',
    group: 'time',
    thumb: 'countdown-timer',
    title: 'Countdown Timer & Alarm',
    path: '/countdown-timer',
    description:
      'Quick presets or custom hours, minutes, and seconds plus a simple alarm clock tab with a gentle triple-pulse chime.',
  },
  {
    id: 'pomodoro',
    group: 'time',
    thumb: 'pomodoro',
    title: 'Pomodoro Timer',
    path: '/pomodoro',
    description:
      'Stay focused gently with 25/5/15 minute blocks, a calm visual ring, optional soft tick audio, and a singing-bowl bell when time finishes.',
  },
  {
    id: 'stopwatch',
    group: 'time',
    thumb: 'stopwatch',
    title: 'Stopwatch',
    path: '/stopwatch',
    description:
      'Clean millisecond stopwatch with lap splits and subtle tactile click sounds. Ideal for workouts, cooking, debates, or study drills.',
  },
  {
    id: 'time-zone-converter',
    group: 'time',
    thumb: 'time-zone',
    title: 'Time Zone Converter',
    path: '/time-zone-converter',
    description:
      'Slide ±12 hours to compare cities across the globe simultaneously with Daytime and Off-hours overlap indicators.',
  },
  {
    id: 'random-number',
    group: 'random',
    thumb: 'random-number',
    title: 'Random Number Generator',
    path: '/random-number',
    description:
      'Pick one or many random numbers between any min and max, disallow duplicates, sort ascending, copy, and keep recent draw history.',
  },
  {
    id: 'team-generator',
    group: 'random',
    thumb: 'team-generator',
    title: 'Team Generator & Shuffler',
    path: '/team-generator',
    description:
      'Paste a list of names to split into balanced teams, shuffle the order randomly, or draw a single lot with soft sound effects.',
  },
  {
    id: 'dice',
    group: 'random',
    thumb: 'dice',
    title: '3D Dice Roller',
    path: '/dice',
    description:
      'Roll 1 to 6 crisp dice with 3D GSAP tumbling physics, wooden clatter audio, total sum, and recent roll history.',
  },
  {
    id: 'coin',
    group: 'random',
    thumb: 'coin',
    title: 'Coin Flip',
    path: '/coin',
    description:
      'Flip a smooth 3D coin with a metallic ping sound, Heads and Tails totals, and a clean history strip for instant fair decisions.',
  },
  {
    id: 'counter',
    group: 'classroom',
    thumb: 'counter',
    title: 'Tally Counter',
    path: '/counter',
    description:
      'Count anything effortlessly with Space or arrow keys, soft click audio, custom step sizes, and an optional chime when you hit your goal.',
  },
  {
    id: 'text-to-speech',
    group: 'classroom',
    thumb: 'tts',
    title: 'Text to Speech',
    path: '/text-to-speech',
    description:
      'Listen to any typed or pasted text read aloud using your browser built-in voices with speed and pitch sliders.',
  },
  {
    id: 'metronome',
    group: 'classroom',
    thumb: 'metronome',
    title: 'Metronome & Tap Tempo',
    path: '/metronome',
    description:
      'Steady Web Audio practice metronome with 30–240 BPM, time signatures, accented downbeat, Tap Tempo, and visual beat indicator.',
  },
  {
    id: 'symbols',
    group: 'text',
    thumb: 'symbols',
    title: 'Symbol & Emoji List',
    path: '/symbols',
    description:
      '☀ ☁ ☂ ☃ ☯ ☸ ♕ ☎ ✄ ✈ ★ ♥ → ✓ Click any symbol or emoji to copy immediately with a gentle pop sound and paste anywhere.',
  },
  {
    id: 'font-generator',
    group: 'text',
    thumb: 'font-generator',
    title: 'Cool Font Generator',
    path: '/font-generator',
    description:
      'outline font / 𝕃𝕠𝕣𝕖𝕞 · bubble / ⓛⓞⓡⓔⓜ · cursive / 𝓛𝓸𝓻𝓮𝓶 · small caps / ʟᴏʀᴇᴍ. Copy any style in one click with a pop sound.',
  },
  {
    id: 'case-converter',
    group: 'text',
    thumb: 'case',
    title: 'Case Converter & Kaomoji',
    path: '/case-converter',
    description:
      'Transform text between UPPER, lower, Title, camel, kebab, or snake case—plus copy classic kaomoji like ¯\\_(ツ)_/¯.',
  },
  {
    id: 'word-counter',
    group: 'text',
    thumb: 'word',
    title: 'Word Counter',
    path: '/word-counter',
    description:
      'Live count for words, characters, sentences, paragraphs, reading time, and top repeated keywords as you write or paste.',
  },
  {
    id: 'text-compare',
    group: 'text',
    thumb: 'diff',
    title: 'Text Compare (Diff)',
    path: '/text-compare',
    description:
      'Paste two versions of any text to highlight added and removed lines cleanly right inside your browser.',
  },
  {
    id: 'images-suite',
    group: 'media',
    thumb: 'images',
    title: 'Image Tools',
    path: '/image-compressor',
    chips: [
      { label: 'Compress', path: '/image-compressor' },
      { label: 'Resize', path: '/image-resizer' },
      { label: 'Target KB', path: '/photo-size-reducer-kb' },
      { label: 'Crop', path: '/image-cropper' },
      { label: 'JPG to PDF', path: '/jpg-to-pdf' },
    ],
  },
  {
    id: 'pdf-suite',
    group: 'media',
    thumb: 'pdf',
    title: 'Online PDF Tools',
    path: '/pdf-merger',
    chips: [
      { label: 'Merge', path: '/pdf-merger' },
      { label: 'Split', path: '/pdf-splitter' },
      { label: 'Compress', path: '/pdf-compressor' },
      { label: 'JPG to PDF', path: '/jpg-to-pdf' },
    ],
  },
  {
    id: 'ruler-suite',
    group: 'measurement',
    thumb: 'ruler',
    title: 'Ruler & Unit Converters',
    path: '/online-ruler-cm',
    chips: [
      { label: 'Centimeter Ruler', path: '/online-ruler-cm' },
      { label: 'Inch Ruler', path: '/online-ruler-inches' },
      { label: 'Length', path: '/length-converter' },
      { label: 'Feet to CM', path: '/feet-to-cm' },
      { label: 'Height', path: '/height-converter' },
      { label: 'Weight', path: '/weight-converter' },
      { label: 'Temperature', path: '/temperature-converter' },
    ],
  },
  {
    id: 'protractor',
    group: 'measurement',
    thumb: 'protractor',
    title: 'Protractor & Pixel Box',
    path: '/protractor',
    description:
      'Interactive 0–180° angle and slope protractor paired with a live pixel box measurer and aspect ratio preview.',
  },
  {
    id: 'calculators-suite',
    group: 'calculators',
    thumb: 'calculators',
    title: 'Everyday Calculators',
    path: '/percentage-calculator',
    chips: [
      { label: 'Percentage', path: '/percentage-calculator' },
      { label: 'Age', path: '/age-calculator' },
      { label: 'GST / Tax', path: '/gst-calculator' },
      { label: 'EMI Loan', path: '/emi-calculator' },
      { label: 'Discount', path: '/discount-calculator' },
      { label: 'BMI', path: '/bmi-calculator' },
      { label: 'Compound / SIP', path: '/compound-interest-calculator' },
      { label: 'Paint', path: '/paint-calculator' },
    ],
  },
  {
    id: 'land-suite',
    group: 'calculators',
    thumb: 'land',
    title: 'Land Area Converters',
    path: '/gaj-to-square-feet',
    chips: [
      { label: 'Gaj → Sq Ft', path: '/gaj-to-square-feet' },
      { label: 'Sq Ft → Gaj', path: '/square-feet-to-gaj' },
    ],
  },
  {
    id: 'qr',
    group: 'developer',
    thumb: 'qr',
    title: 'QR Code Generator',
    path: '/qr-code-generator',
    description:
      'Free, instant, and private. Paste any link or note, pick custom colors and size, and download a crisp scannable PNG QR code.',
  },
  {
    id: 'password-generator',
    group: 'developer',
    thumb: 'password',
    title: 'Password Generator',
    path: '/password-generator',
    description:
      'Cryptographically strong random passwords via Web Crypto API with custom length, ambiguity filter, and entropy readout.',
  },
  {
    id: 'json-formatter',
    group: 'developer',
    thumb: 'json',
    title: 'JSON Formatter',
    path: '/json-formatter',
    description:
      'Format, minify, and validate JSON data right in your browser with clear line error hints and structure stats.',
  },
  {
    id: 'regex-tester',
    group: 'developer',
    thumb: 'regex',
    title: 'Regex Tester',
    path: '/regex-tester',
    description:
      'Test JavaScript regular expressions live with g/i/m flags, syntax error hints, match indices, and capture groups.',
  },
  {
    id: 'screen-tools',
    group: 'developer',
    thumb: 'screen-tools',
    title: 'Screen Test & Device Info',
    path: '/screen-tools',
    description:
      'Fullscreen white/warm/black/RGB color panels for lighting or dead-pixel checks plus live viewport, resolution, and DPR specs.',
  },
  {
    id: 'color-picker',
    group: 'developer',
    thumb: 'color-picker',
    title: 'Color Picker & Contrast',
    path: '/color-picker',
    description:
      'Convert HEX, RGB, and HSL live, generate harmonious palettes, and check WCAG AA/AAA text contrast ratios in one click.',
  },
  {
    id: 'base64-url-encoder',
    group: 'developer',
    thumb: 'base64',
    title: 'Base64 & URL Encoder',
    path: '/base64-url-encoder',
    description:
      'Encode and decode UTF-8 text or URLs cleanly in your browser with instant copy, swap, and clear error hints.',
  },
];

function DirectoryCard({
  entry,
  onGo,
}: {
  entry: DirectoryEntry;
  onGo: (e: React.MouseEvent, path: string) => void;
}) {
  const thumbRef = useRef<HTMLAnchorElement>(null);
  const style = GROUP_STYLES[entry.group];

  useEffect(() => attachCardTilt(thumbRef.current, 10), []);

  return (
    <article
      className="kova-dir-card kova-fun-card group relative flex flex-col sm:flex-row items-start gap-4 rounded-2xl border border-[#e3e8f0] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
    >
      <a
        ref={thumbRef}
        href={entry.path}
        onClick={(e) => onGo(e, entry.path)}
        aria-label={entry.title}
        className="kova-tilt-item shrink-0 self-start rounded-xl"
      >
        <SuiteThumbnail id={entry.thumb} />
      </a>

      <div className="min-w-0 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase"
            style={{
              backgroundColor: style.softBg,
              color: style.softText,
              border: `1px solid ${style.softBorder}`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: style.dot }}
              aria-hidden="true"
            />
            {style.label}
          </span>
        </div>

        <h2 className="text-[17.5px] font-bold leading-snug tracking-[-0.015em] text-slate-900">
          <a
            href={entry.path}
            onClick={(e) => onGo(e, entry.path)}
            className="hover:text-[#2563eb] transition-colors inline-flex items-center gap-1"
          >
            <span>{entry.title}</span>
          </a>
        </h2>

        {entry.description && (
          <p className="mt-1.5 text-[13.5px] leading-[1.52] text-slate-600">{entry.description}</p>
        )}

        {entry.chips && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {entry.chips.map((chip) => (
              <a
                key={chip.path}
                href={chip.path}
                onClick={(e) => onGo(e, chip.path)}
                className="kova-press inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                style={{
                  backgroundColor: style.chipBg,
                  border: `1px solid ${style.chipBorder}`,
                  color: style.chipText,
                }}
              >
                {chip.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function HomePage({
  implementedTools,
  favorites,
  recents,
  onNavigate,
}: HomePageProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const gridRef = useRef<HTMLDivElement>(null);

  // Interactive Hero Mini-Toy states
  const [coinSide, setCoinSide] = useState<'Heads' | 'Tails'>('Heads');
  const [coinCount, setCoinCount] = useState(0);
  const [coinAnimKey, setCoinAnimKey] = useState(0);

  const [dieValue, setDieValue] = useState(6);
  const [dieCount, setDieCount] = useState(0);
  const [dieAnimKey, setDieAnimKey] = useState(0);

  const [luckyNum, setLuckyNum] = useState(42);
  const [luckyCount, setLuckyCount] = useState(0);
  const [luckyAnimKey, setLuckyAnimKey] = useState(0);

  useGsapStagger(gridRef, '.kova-dir-card', activeFilter);

  const counts = useMemo(() => {
    const map: Record<FilterKey, number> = {
      all: DIRECTORY_ENTRIES.length,
      classroom: 0,
      random: 0,
      time: 0,
      text: 0,
      measurement: 0,
      media: 0,
      calculators: 0,
      developer: 0,
    };
    DIRECTORY_ENTRIES.forEach((e) => {
      map[e.group] += 1;
    });
    return map;
  }, []);

  const filteredEntries = useMemo(
    () =>
      activeFilter === 'all'
        ? DIRECTORY_ENTRIES
        : DIRECTORY_ENTRIES.filter((entry) => entry.group === activeFilter),
    [activeFilter]
  );

  const recentTools = useMemo(
    () =>
      recents
        .map((id) => implementedTools.find((t) => t.id === id))
        .filter((x): x is ToolDefinition => Boolean(x))
        .slice(0, 6),
    [recents, implementedTools]
  );

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => implementedTools.find((t) => t.id === id))
        .filter((x): x is ToolDefinition => Boolean(x))
        .slice(0, 6),
    [favorites, implementedTools]
  );

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    playClick();
    onNavigate(path);
  };

  const handleFlipCoin = () => {
    playCoin();
    const next: 'Heads' | 'Tails' = Math.random() < 0.5 ? 'Heads' : 'Tails';
    setCoinSide(next);
    setCoinCount((c) => c + 1);
    setCoinAnimKey((k) => k + 1);
  };

  const handleRollDie = () => {
    playDice();
    const next = Math.floor(Math.random() * 6) + 1;
    setDieValue(next);
    setDieCount((c) => c + 1);
    setDieAnimKey((k) => k + 1);
  };

  const handleLuckyDraw = () => {
    const next = Math.floor(Math.random() * 100) + 1;
    playPop(1.0 + (next % 5) * 0.08);
    setLuckyNum(next);
    setLuckyCount((c) => c + 1);
    setLuckyAnimKey((k) => k + 1);
  };

  const handleSurpriseMe = () => {
    const allPaths = [
      ...implementedTools.map((t) => `/${t.slug}`),
      ...IMPLEMENTED_GAMES.map((g) => `/games/${g.slug}`),
    ];
    if (allPaths.length === 0) return;
    const pick = allPaths[Math.floor(Math.random() * allPaths.length)];
    playPop(1.22);
    onNavigate(pick);
  };

  return (
    <div className="mx-auto max-w-[1180px] px-3 sm:px-5 py-5 sm:py-7 space-y-6">
      {/* Interactive Hero Playground Card */}
      <section
        aria-label="Interactive playground hero"
        className="relative overflow-hidden rounded-3xl border border-[#e0e7f2] bg-white px-5 sm:px-8 py-6 sm:py-8 shadow-[0_10px_34px_-18px_rgba(37,99,235,0.18)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-sky-100/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-amber-100/70 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Punchy copy + Action buttons */}
          <div className="lg:col-span-6 space-y-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.08]">
              Your everyday{' '}
              <span className="text-[#2563eb]">playground.</span>
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-relaxed text-slate-600 max-w-xl">
              {implementedTools.length} instant browser tools &amp; {IMPLEMENTED_GAMES.length} playable classic games — zero sign-up, zero uploads, all fun.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="kova-press inline-flex items-center gap-2 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(37,99,235,0.65)] cursor-pointer"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                <span>Surprise Me!</span>
              </button>

              <a
                href="/wheel"
                onClick={(e) => go(e, '/wheel')}
                className="kova-press inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100 px-4 py-2.5 text-sm font-semibold text-amber-800"
              >
                <Disc3 className="w-4 h-4 text-amber-600" aria-hidden="true" />
                <span>Spin the Wheel</span>
              </a>

              <a
                href="/games"
                onClick={(e) => go(e, '/games')}
                className="kova-press inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 hover:bg-violet-100 px-4 py-2.5 text-sm font-semibold text-violet-800"
              >
                <Gamepad2 className="w-4 h-4 text-violet-600" aria-hidden="true" />
                <span>Play Games ({IMPLEMENTED_GAMES.length})</span>
              </a>
            </div>
          </div>

          {/* Right: 3 Live Playable Mini-Toys */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200/80 bg-[#f7f9fd] p-3 sm:p-4">
              <div className="flex items-center justify-between px-1 pb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  Tap to play right here
                </span>
                <span className="text-[11px] font-medium text-slate-400">Instant toys</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {/* Quick Coin Flip */}
                <button
                  type="button"
                  onClick={handleFlipCoin}
                  aria-label="Flip coin"
                  className="kova-fun-card kova-press flex flex-col items-center justify-between rounded-2xl border border-amber-200/90 bg-white px-2.5 py-3.5 text-center shadow-sm cursor-pointer min-h-[126px]"
                >
                  <div
                    key={coinAnimKey}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-inner font-extrabold text-lg ${
                      coinSide === 'Heads'
                        ? 'border-amber-400 bg-amber-100 text-amber-800'
                        : 'border-slate-300 bg-slate-100 text-slate-700'
                    } ${coinAnimKey > 0 ? 'kova-spin-once' : ''}`}
                  >
                    {coinSide === 'Heads' ? 'H' : 'T'}
                  </div>
                  <div className="mt-2">
                    <div
                      data-testid="hero-coin-result"
                      className="text-sm font-bold text-slate-900 leading-tight"
                    >
                      {coinSide}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">
                      {coinCount === 0 ? 'Flip coin' : `${coinCount} ${coinCount === 1 ? 'flip' : 'flips'}`}
                    </div>
                  </div>
                </button>

                {/* Quick Dice Roll */}
                <button
                  type="button"
                  onClick={handleRollDie}
                  aria-label="Roll dice"
                  className="kova-fun-card kova-press flex flex-col items-center justify-between rounded-2xl border border-rose-200/90 bg-white px-2.5 py-3.5 text-center shadow-sm cursor-pointer min-h-[126px]"
                >
                  <div
                    key={dieAnimKey}
                    className={dieAnimKey > 0 ? 'kova-pop-bounce' : ''}
                  >
                    <MiniDieFace value={dieValue} />
                  </div>
                  <div className="mt-2">
                    <div
                      data-testid="hero-dice-result"
                      className="text-sm font-bold text-slate-900 leading-tight tabular-nums whitespace-nowrap"
                    >
                      Rolled {dieValue}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">
                      {dieCount === 0 ? 'Roll die' : `${dieCount} ${dieCount === 1 ? 'roll' : 'rolls'}`}
                    </div>
                  </div>
                </button>

                {/* Lucky Number Draw */}
                <button
                  type="button"
                  onClick={handleLuckyDraw}
                  aria-label="Draw lucky number"
                  className="kova-fun-card kova-press flex flex-col items-center justify-between rounded-2xl border border-emerald-200/90 bg-white px-2.5 py-3.5 text-center shadow-sm cursor-pointer min-h-[126px]"
                >
                  <div
                    key={luckyAnimKey}
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 text-lg font-extrabold text-emerald-700 tabular-nums shadow-inner ${
                      luckyAnimKey > 0 ? 'kova-pop-bounce' : ''
                    }`}
                  >
                    {luckyNum}
                  </div>
                  <div className="mt-2">
                    <div
                      data-testid="hero-lucky-result"
                      className="text-sm font-bold text-slate-900 leading-tight inline-flex items-center gap-0.5"
                    >
                      <Hash className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Lucky</span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">
                      {luckyCount === 0 ? 'Pick 1–100' : `${luckyCount} ${luckyCount === 1 ? 'draw' : 'draws'}`}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory Section */}
      <section aria-label="Tool directory" className="space-y-5">
        {/* Colorful Pill Category Filter Strip */}
        <nav
          aria-label="Filter tools by category"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_DEFS.map((def) => {
            const isActive = activeFilter === def.id;
            const st = GROUP_STYLES[def.id];
            return (
              <button
                key={def.id}
                type="button"
                onClick={() => {
                  playPop(isActive ? 0.9 : 1.08);
                  setActiveFilter(def.id);
                }}
                aria-pressed={isActive}
                className="kova-press inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                style={
                  isActive
                    ? {
                        backgroundColor: st.activeBg,
                        color: st.activeText,
                        border: `1px solid ${st.activeBg}`,
                      }
                    : {
                        backgroundColor: '#ffffff',
                        color: '#334155',
                        border: `1px solid #e2e8f0`,
                      }
                }
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: isActive ? '#ffffff' : st.dot }}
                  aria-hidden="true"
                />
                <span>{def.label}</span>
                {def.id !== 'all' && (
                  <span
                    className="text-[11.5px] font-bold tabular-nums"
                    style={{ color: isActive ? 'rgba(255,255,255,0.85)' : '#64748b' }}
                  >
                    {counts[def.id]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Subtle Saved / Recents Quick Row (only when real saved data exists) */}
        {(favoriteTools.length > 0 || recentTools.length > 0) && (
          <div className="rounded-2xl border border-[#e3e8f0] bg-white px-4 py-3 space-y-2 shadow-[0_1px_4px_rgba(15,23,42,0.02)]">
            {favoriteTools.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-rose-600 mr-1">
                  <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                  Saved
                </span>
                {favoriteTools.map((tool) => (
                  <a
                    key={tool.id}
                    href={`/${tool.slug}`}
                    onClick={(e) => go(e, `/${tool.slug}`)}
                    className="kova-press rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    {tool.name}
                  </a>
                ))}
              </div>
            )}
            {recentTools.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500 mr-1">
                  <History className="w-3.5 h-3.5" aria-hidden="true" />
                  Recent
                </span>
                {recentTools.map((tool) => (
                  <a
                    key={tool.id}
                    href={`/${tool.slug}`}
                    onClick={(e) => go(e, `/${tool.slug}`)}
                    className="kova-press rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700 hover:border-[#2563eb] hover:text-[#2563eb]"
                  >
                    {tool.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tactile 2-Column Bento Utility Cards with GSAP 3D entrance & tilt */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 kova-perspective"
        >
          {filteredEntries.map((entry) => (
            <DirectoryCard key={entry.id} entry={entry} onGo={go} />
          ))}
        </div>
      </section>

      {/* Vibrant Arcade Games Showcase Shelf */}
      <section
        aria-label="Games and Entertainment"
        className="rounded-3xl border border-violet-200/80 bg-white px-5 sm:px-7 py-6 sm:py-7 shadow-[0_10px_30px_-18px_rgba(124,58,237,0.18)] space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="inline-flex items-center gap-2 text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-slate-900">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Gamepad2 className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              <span>Arcade Games ({IMPLEMENTED_GAMES.length} playable)</span>
            </h2>
            <p className="text-sm text-slate-500">
              Pick a classic board, puzzle, or reflex game and play right inside your browser.
            </p>
          </div>
          <a
            href="/games"
            onClick={(e) => go(e, '/games')}
            className="kova-press inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 hover:bg-violet-100 px-4 py-2 text-xs font-bold text-violet-800"
          >
            <span>Open Game Library</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {IMPLEMENTED_GAMES.map((game) => (
            <a
              key={game.id}
              href={`/games/${game.slug}`}
              onClick={(e) => go(e, `/games/${game.slug}`)}
              className="kova-fun-card kova-press group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-white p-3.5 min-h-[112px]"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-sm shrink-0"
                  style={{ backgroundColor: game.accentColor }}
                  aria-hidden="true"
                >
                  {getGameMonogram(game.id, game.name)}
                </span>
                <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
                  {game.genre}
                </span>
              </div>

              <div className="mt-3">
                <div className="text-[13.5px] font-bold text-slate-900 leading-snug group-hover:text-[#2563eb] transition-colors">
                  {game.name}
                </div>
                <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 group-hover:text-[#2563eb] transition-colors">
                  <span>Play</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Bottom Full Index Button */}
      <div className="pt-1">
        <a
          href="/tools"
          onClick={(e) => go(e, '/tools')}
          className="kova-fun-card kova-press flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] py-3.5 text-[15px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,0.75)]"
        >
          <span>Browse Full Index ({implementedTools.length} live tools &amp; {IMPLEMENTED_GAMES.length} games)</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>

      {/* Calm matching FAQ strip (aligns with FAQPage JSON-LD) */}
      <section
        aria-label="Frequently asked questions"
        className="rounded-3xl border border-[#e3e8f0] bg-white px-5 sm:px-7 py-5 sm:py-6 space-y-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]"
      >
        <h2 className="text-sm font-bold text-slate-900 mb-2">Quick answers</h2>
        {[
          {
            q: 'Are Kova tools and games completely free?',
            a: `Yes. All ${implementedTools.length} utilities and ${IMPLEMENTED_GAMES.length} classic browser games on Kova are completely free to use with no sign-up required.`,
          },
          {
            q: 'Are my uploaded photos, PDFs, or text sent to a server?',
            a: 'No. Every tool runs locally inside your browser using JavaScript, Canvas, Web Crypto, Web Audio, and pdf-lib, so your files never leave your device.',
          },
          {
            q: 'Does Kova work on mobile phones and offline?',
            a: 'Yes. Kova is mobile-first, responsive, and installable as a Progressive Web App (PWA) so core tools and games work offline after your first visit.',
          },
        ].map((faq) => (
          <details
            key={faq.q}
            className="group rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[13.5px]"
          >
            <summary className="cursor-pointer font-semibold text-slate-800 list-none flex items-center justify-between gap-2">
              <span>{faq.q}</span>
              <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180 shrink-0" aria-hidden="true" />
            </summary>
            <p className="mt-2 text-slate-600 leading-relaxed">{faq.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
