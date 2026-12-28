/**
 * Crisp, calm, handcrafted inline SVG miniature previews inspired by classic
 * browser utility directories. Zero external images, instant load, crisp at any DPI.
 */
export function SuiteThumbnail({ id }: { id: string }) {
  return (
    <div className="kova-thumb-3d flex h-[74px] w-[96px] shrink-0 items-center justify-center rounded-md border border-[#d9dfe6] bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.05)] group-hover:shadow-[0_8px_18px_rgba(47,126,196,0.16)] group-hover:border-[#b7d1eb]">
      {renderSvg(id)}
    </div>
  );
}

function renderSvg(id: string) {
  switch (id) {
    case 'wheel':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fbff" />
          <g transform="translate(46,37)">
            <path d="M0,0 L0,-27 A27,27 0 0,1 23.4,-13.5 Z" fill="#60a5fa" />
            <path d="M0,0 L23.4,-13.5 A27,27 0 0,1 23.4,13.5 Z" fill="#86efac" />
            <path d="M0,0 L23.4,13.5 A27,27 0 0,1 0,27 Z" fill="#fde68a" />
            <path d="M0,0 L0,27 A27,27 0 0,1 -23.4,13.5 Z" fill="#fca5a5" />
            <path d="M0,0 L-23.4,13.5 A27,27 0 0,1 -23.4,-13.5 Z" fill="#c4b5fd" />
            <path d="M0,0 L-23.4,-13.5 A27,27 0 0,1 0,-27 Z" fill="#93c5fd" />
            <circle r="27" fill="none" stroke="#475569" strokeWidth="1.2" />
            <circle r="5" fill="#ffffff" stroke="#475569" strokeWidth="1.5" />
          </g>
          <polygon points="73,37 83,32 83,42" fill="#ef4444" />
        </svg>
      );
    case 'led-banner':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#0f172a" />
          <rect x="6" y="18" width="84" height="38" rx="5" fill="#020617" stroke="#334155" strokeWidth="1.5" />
          <text x="48" y="43" textAnchor="middle" fontSize="15" fontWeight="700" fill="#22c55e" fontFamily="monospace">
            LED →
          </text>
          <line x1="12" y1="24" x2="84" y2="24" stroke="#22c55e" strokeWidth="1" strokeDasharray="2 3" opacity="0.45" />
          <line x1="12" y1="50" x2="84" y2="50" stroke="#22c55e" strokeWidth="1" strokeDasharray="2 3" opacity="0.45" />
        </svg>
      );
    case 'analog-clock':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f5f8fc" />
          <circle cx="48" cy="37" r="26" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="48"
              y1="15"
              x2="48"
              y2="19"
              stroke="#334155"
              strokeWidth="2"
              transform={`rotate(${deg} 48 37)`}
            />
          ))}
          <line x1="48" y1="37" x2="48" y2="23" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" transform="rotate(-45 48 37)" />
          <line x1="48" y1="37" x2="62" y2="28" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <line x1="48" y1="41" x2="36" y2="52" stroke="#dc2626" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="48" cy="37" r="2.4" fill="#dc2626" />
        </svg>
      );
    case 'digital-clock':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#eff6ff" />
          <rect x="8" y="16" width="80" height="42" rx="6" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1.6" />
          <text x="48" y="42" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1e3a5f" fontFamily="monospace">
            09:41
          </text>
          <text x="48" y="52" textAnchor="middle" fontSize="7" fill="#2f7ec4" fontFamily="sans-serif">
            Mon · Dec 28
          </text>
        </svg>
      );
    case 'countdown-timer':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fffaf0" />
          <rect x="14" y="18" width="68" height="38" rx="8" fill="#ffffff" stroke="#f59e0b" strokeWidth="2" />
          <text x="48" y="42" textAnchor="middle" fontSize="16" fontWeight="700" fill="#b45309" fontFamily="monospace">
            05:00
          </text>
          <circle cx="76" cy="20" r="6" fill="#f59e0b" />
          <path d="M76 17 V20 L78 21.5" stroke="#ffffff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'time-zone':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f0f9ff" />
          <circle cx="48" cy="37" r="24" fill="#dbeafe" stroke="#2f7ec4" strokeWidth="1.8" />
          <ellipse cx="48" cy="37" rx="11" ry="24" fill="none" stroke="#2f7ec4" strokeWidth="1.3" />
          <line x1="24" y1="37" x2="72" y2="37" stroke="#2f7ec4" strokeWidth="1.3" />
          <line x1="28" y1="26" x2="68" y2="26" stroke="#60a5fa" strokeWidth="1" />
          <line x1="28" y1="48" x2="68" y2="48" stroke="#60a5fa" strokeWidth="1" />
        </svg>
      );
    case 'random-number':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f5f3ff" />
          <rect x="12" y="18" width="22" height="36" rx="5" fill="#ffffff" stroke="#8b5cf6" strokeWidth="1.8" />
          <rect x="37" y="14" width="22" height="44" rx="5" fill="#7c3aed" />
          <rect x="62" y="18" width="22" height="36" rx="5" fill="#ffffff" stroke="#8b5cf6" strokeWidth="1.8" />
          <text x="23" y="41" textAnchor="middle" fontSize="13" fontWeight="700" fill="#6d28d9" fontFamily="monospace">7</text>
          <text x="48" y="42" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ffffff" fontFamily="monospace">42</text>
          <text x="73" y="41" textAnchor="middle" fontSize="13" fontWeight="700" fill="#6d28d9" fontFamily="monospace">9</text>
        </svg>
      );
    case 'team-generator':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f0fdf4" />
          <rect x="11" y="14" width="34" height="46" rx="5" fill="#ffffff" stroke="#22c55e" strokeWidth="1.8" />
          <rect x="51" y="14" width="34" height="46" rx="5" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.8" />
          <circle cx="28" cy="27" r="5" fill="#22c55e" />
          <rect x="18" y="37" width="20" height="4" rx="2" fill="#bbf7d0" />
          <rect x="18" y="45" width="16" height="4" rx="2" fill="#bbf7d0" />
          <circle cx="68" cy="27" r="5" fill="#3b82f6" />
          <rect x="58" y="37" width="20" height="4" rx="2" fill="#bfdbfe" />
          <rect x="58" y="45" width="16" height="4" rx="2" fill="#bfdbfe" />
        </svg>
      );
    case 'scoreboard':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fafc" />
          <rect x="10" y="14" width="36" height="46" rx="6" fill="#2f7ec4" />
          <rect x="50" y="14" width="36" height="46" rx="6" fill="#059669" />
          <text x="28" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#ffffff" fontFamily="monospace">12</text>
          <text x="68" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#ffffff" fontFamily="monospace">09</text>
        </svg>
      );
    case 'password':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#ecfdf5" />
          <path d="M36 33 V25 A12 12 0 0 1 60 25 V33" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
          <rect x="26" y="32" width="44" height="30" rx="6" fill="#059669" />
          <text x="48" y="51" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff" fontFamily="monospace">****</text>
        </svg>
      );
    case 'tts':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f0f9ff" />
          <polygon points="22,30 34,30 48,18 48,56 34,44 22,44" fill="#2f7ec4" />
          <path d="M55 29 Q64 37 55 45" fill="none" stroke="#2f7ec4" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M62 22 Q76 37 62 52" fill="none" stroke="#60a5fa" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'protractor':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fefce8" />
          <path d="M14 54 A34 34 0 0 1 82 54 Z" fill="#ffffff" stroke="#ca8a04" strokeWidth="2" />
          <path d="M48 54 L82 54 A34 34 0 0 0 71 29 Z" fill="#3b82f6" opacity="0.2" />
          <line x1="48" y1="54" x2="71" y2="29" stroke="#2f7ec4" strokeWidth="2.2" />
          <circle cx="48" cy="54" r="3" fill="#854d0e" />
        </svg>
      );
    case 'screen-tools':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f1f5f9" />
          <rect x="14" y="13" width="68" height="40" rx="4" fill="#ffffff" stroke="#475569" strokeWidth="2.2" />
          <rect x="19" y="18" width="19" height="30" fill="#ef4444" opacity="0.85" />
          <rect x="38.5" y="18" width="19" height="30" fill="#22c55e" opacity="0.85" />
          <rect x="58" y="18" width="19" height="30" fill="#3b82f6" opacity="0.85" />
          <rect x="42" y="53" width="12" height="5" fill="#475569" />
          <rect x="32" y="58" width="32" height="3.5" rx="1.5" fill="#64748b" />
        </svg>
      );
    case 'regex':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#eef2ff" />
          <text x="48" y="45" textAnchor="middle" fontSize="21" fontWeight="700" fill="#4f46e5" fontFamily="monospace">
            /.*+/
          </text>
        </svg>
      );
    case 'diff':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fafc" />
          <rect x="12" y="14" width="72" height="12" rx="3" fill="#fee2e2" />
          <rect x="12" y="31" width="72" height="12" rx="3" fill="#dcfce7" />
          <rect x="12" y="48" width="72" height="12" rx="3" fill="#e2e8f0" />
          <text x="18" y="23" fontSize="9" fontWeight="700" fill="#991b1b" fontFamily="monospace">− old line</text>
          <text x="18" y="40" fontSize="9" fontWeight="700" fill="#166534" fontFamily="monospace">+ new line</text>
        </svg>
      );
    case 'case':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fdf4ff" />
          <text x="48" y="39" textAnchor="middle" fontSize="23" fontWeight="700" fill="#a21caf" fontFamily="sans-serif">
            Aa
          </text>
          <text x="48" y="55" textAnchor="middle" fontSize="9" fill="#6b7280" fontFamily="monospace">
            UPPER · camel
          </text>
        </svg>
      );
    case 'metronome':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fffbeb" />
          <polygon points="32,62 48,12 64,62" fill="#f59e0b" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
          <line x1="48" y1="54" x2="68" y2="20" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          <circle cx="61" cy="31" r="4.5" fill="#2f7ec4" />
        </svg>
      );
    case 'color-picker':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fafc" />
          <circle cx="34" cy="37" r="16" fill="#2f7ec4" />
          <circle cx="50" cy="37" r="16" fill="#10b981" opacity="0.88" />
          <circle cx="64" cy="37" r="16" fill="#f59e0b" opacity="0.85" />
        </svg>
      );
    case 'base64':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#eff6ff" />
          <text x="48" y="34" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1d4ed8" fontFamily="monospace">
            b64 / %20
          </text>
          <text x="48" y="52" textAnchor="middle" fontSize="11" fill="#475569" fontFamily="monospace">
            SHA-256
          </text>
        </svg>
      );
    case 'whiteboard':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f3f5f8" />
          <rect x="10" y="9" width="52" height="36" rx="4" fill="#23302b" stroke="#94a3b8" strokeWidth="2" />
          <text x="17" y="25" fontSize="9" fill="#f8fafc" fontFamily="monospace">1+2=3</text>
          <path d="M18 35 Q30 29 44 37" stroke="#fde047" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="34" y="29" width="52" height="36" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
          <path d="M43 44 C50 38, 56 54, 66 42" stroke="#2f7ec4" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M46 55 L74 55" stroke="#fb7185" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="72" cy="41" r="4" fill="#38bdf8" />
        </svg>
      );
    case 'flip-clock':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f5f7fa" />
          <rect x="12" y="15" width="33" height="44" rx="5" fill="#1e242b" />
          <rect x="51" y="15" width="33" height="44" rx="5" fill="#1e242b" />
          <text x="28.5" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#f8fafc" fontFamily="monospace">10</text>
          <text x="67.5" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#f8fafc" fontFamily="monospace">24</text>
          <line x1="12" y1="37" x2="45" y2="37" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="51" y1="37" x2="84" y2="37" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      );
    case 'pomodoro':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fff7f7" />
          <circle cx="48" cy="40" r="23" fill="#ef4444" opacity="0.9" />
          <path d="M48 19 C43 12, 37 15, 36 20 C42 20, 45 21, 48 19 Z" fill="#16a34a" />
          <path d="M48 19 C53 12, 59 15, 60 20 C54 20, 51 21, 48 19 Z" fill="#22c55e" />
          <path d="M48 40 L48 25 A15,15 0 0,1 61,47 Z" fill="#fee2e2" opacity="0.85" />
          <text x="48" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7f1d1d" fontFamily="monospace">25</text>
        </svg>
      );
    case 'stopwatch':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f6faff" />
          <rect x="42" y="8" width="12" height="5" rx="2" fill="#475569" />
          <rect x="46" y="12" width="4" height="5" fill="#64748b" />
          <circle cx="48" cy="41" r="24" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <circle cx="48" cy="41" r="19" fill="none" stroke="#dbeafe" strokeWidth="3" />
          <path d="M48 41 L48 26" stroke="#2f7ec4" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M48 41 L59 36" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="48" cy="41" r="2.8" fill="#334155" />
        </svg>
      );
    case 'dice':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fafc" />
          <g transform="rotate(-10 35 40)">
            <rect x="17" y="21" width="34" height="34" rx="7" fill="#ffffff" stroke="#475569" strokeWidth="2" />
            <circle cx="26" cy="30" r="3" fill="#ef4444" />
            <circle cx="42" cy="46" r="3" fill="#ef4444" />
            <circle cx="34" cy="38" r="3" fill="#ef4444" />
          </g>
          <g transform="rotate(12 63 36)">
            <rect x="46" y="19" width="34" height="34" rx="7" fill="#ffffff" stroke="#475569" strokeWidth="2" />
            <circle cx="55" cy="28" r="2.6" fill="#1e293b" />
            <circle cx="71" cy="28" r="2.6" fill="#1e293b" />
            <circle cx="55" cy="44" r="2.6" fill="#1e293b" />
            <circle cx="71" cy="44" r="2.6" fill="#1e293b" />
            <circle cx="63" cy="36" r="2.6" fill="#1e293b" />
          </g>
        </svg>
      );
    case 'coin':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fffdf2" />
          <circle cx="48" cy="37" r="25" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          <circle cx="48" cy="37" r="20" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="48" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#78350f">H</text>
        </svg>
      );
    case 'counter':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f5f8fc" />
          <rect x="14" y="17" width="68" height="40" rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
          <text x="48" y="45" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1e293b" fontFamily="monospace">0042</text>
          <circle cx="74" cy="21" r="6" fill="#2f7ec4" />
          <text x="74" y="24.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">+</text>
        </svg>
      );
    case 'symbols':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fdfaff" />
          <text x="20" y="30" fontSize="18" fill="#eab308">☀</text>
          <text x="43" y="30" fontSize="18" fill="#3b82f6">✈</text>
          <text x="64" y="30" fontSize="18" fill="#ec4899">♥</text>
          <text x="20" y="55" fontSize="18" fill="#10b981">★</text>
          <text x="43" y="55" fontSize="18" fill="#6366f1">☯</text>
          <text x="64" y="55" fontSize="18" fill="#0f172a">♫</text>
        </svg>
      );
    case 'font-generator':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fafc" />
          <text x="48" y="34" textAnchor="middle" fontSize="22" fontWeight="700" fill="#2f7ec4">𝒜𝒷𝒸</text>
          <text x="48" y="55" textAnchor="middle" fontSize="13" fill="#475569">🅐🅑🅒 · ᴀʙᴄ</text>
        </svg>
      );
    case 'qr':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#ffffff" />
          <g transform="translate(24,13)" fill="#1e293b">
            <rect x="0" y="0" width="16" height="16" fill="none" stroke="#1e293b" strokeWidth="3" />
            <rect x="5" y="5" width="6" height="6" />
            <rect x="32" y="0" width="16" height="16" fill="none" stroke="#1e293b" strokeWidth="3" />
            <rect x="37" y="5" width="6" height="6" />
            <rect x="0" y="32" width="16" height="16" fill="none" stroke="#1e293b" strokeWidth="3" />
            <rect x="5" y="37" width="6" height="6" />
            <rect x="21" y="2" width="5" height="5" />
            <rect x="22" y="13" width="5" height="5" />
            <rect x="22" y="22" width="8" height="8" />
            <rect x="34" y="22" width="5" height="5" />
            <rect x="42" y="28" width="6" height="6" />
            <rect x="24" y="36" width="6" height="6" />
            <rect x="35" y="39" width="12" height="8" />
          </g>
        </svg>
      );
    case 'images':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f3f8ff" />
          <rect x="18" y="15" width="52" height="40" rx="5" fill="#ffffff" stroke="#60a5fa" strokeWidth="2.5" />
          <circle cx="33" cy="28" r="5" fill="#fbbf24" />
          <path d="M22 49 L36 36 L47 45 L56 37 L66 49 Z" fill="#93c5fd" />
          <rect x="58" y="35" width="18" height="24" rx="2" fill="#2f7ec4" transform="rotate(-12 67 47)" />
          <polygon points="75,58 70,63 66,57" fill="#fde68a" />
        </svg>
      );
    case 'pdf':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fff7f7" />
          <path d="M26 10 H58 L70 22 V64 H26 Z" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" />
          <path d="M58 10 V22 H70" fill="#fecaca" stroke="#dc2626" strokeWidth="2" />
          <rect x="30" y="33" width="36" height="15" rx="2.5" fill="#dc2626" />
          <text x="48" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">PDF</text>
          <line x1="33" y1="55" x2="61" y2="55" stroke="#fca5a5" strokeWidth="2" />
        </svg>
      );
    case 'ruler':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#fffbeb" />
          <g transform="rotate(-18 48 37)">
            <rect x="6" y="25" width="84" height="24" rx="3" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
            {[14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84].map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1={25}
                x2={x}
                y2={idx % 2 === 0 ? 39 : 33}
                stroke="#78350f"
                strokeWidth="1.4"
              />
            ))}
          </g>
        </svg>
      );
    case 'calculators':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f0f9ff" />
          <rect x="26" y="9" width="44" height="56" rx="6" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <rect x="32" y="15" width="32" height="12" rx="2" fill="#e2e8f0" />
          <text x="61" y="24" textAnchor="end" fontSize="9" fontWeight="700" fill="#1e293b" fontFamily="monospace">15%</text>
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={33 + c * 11}
                y={33 + r * 9}
                width="8"
                height="6.5"
                rx="1.5"
                fill={c === 2 ? '#2f7ec4' : '#cbd5e1'}
              />
            ))
          )}
        </svg>
      );
    case 'land':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f0fdf4" />
          <polygon points="18,52 38,20 76,24 62,56" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
          <line x1="28" y1="36" x2="69" y2="40" stroke="#16a34a" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="48" y="42" textAnchor="middle" fontSize="9" fontWeight="700" fill="#166534">sq ft</text>
        </svg>
      );
    case 'word':
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f8fafc" />
          <rect x="20" y="12" width="56" height="50" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
          <line x1="29" y1="24" x2="66" y2="24" stroke="#334155" strokeWidth="2.5" />
          <line x1="29" y1="33" x2="61" y2="33" stroke="#94a3b8" strokeWidth="2" />
          <line x1="29" y1="42" x2="64" y2="42" stroke="#94a3b8" strokeWidth="2" />
          <text x="29" y="55" fontSize="9" fontWeight="700" fill="#2f7ec4" fontFamily="monospace">128w</text>
        </svg>
      );
    case 'json':
    default:
      return (
        <svg viewBox="0 0 96 74" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="74" fill="#f1f5f9" />
          <text x="48" y="46" textAnchor="middle" fontSize="28" fontWeight="700" fill="#2f7ec4" fontFamily="monospace">{'{ }'}</text>
        </svg>
      );
  }
}
