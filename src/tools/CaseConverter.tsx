import { useState } from 'react';
import { Copy } from 'lucide-react';
import { convertTextCase } from '../utils/utilityLogic';
import { playClick, playCopy } from '../utils/sounds';

const MODES = [
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'title', label: 'Title Case' },
  { id: 'sentence', label: 'Sentence case' },
  { id: 'camel', label: 'camelCase' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'snake', label: 'snake_case' },
  { id: 'toggle', label: 'tOGGLE cASE' },
] as const;

const KAOMOJI = [
  '¯\\_(ツ)_/¯',
  '( ͡° ͜ʖ ͡°)',
  '(╯°□°）╯︵ ┻━┻',
  '┬─┬ノ( º _ ºノ)',
  '(づ｡◕‿‿◕｡)づ',
  'ʕ•ᴥ•ʔ',
  '(•̀ᴗ•́)و',
  '♪~ ᕕ(ᐛ)ᕗ',
  '(☞ﾟヮﾟ)☞',
  '(；一_一)',
  '(* ^ ω ^)',
  '＼(＾▽＾)／',
];

export function CaseConverter() {
  const [text, setText] = useState('hello calm world. make every small task effortless.');
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const applyMode = (id: (typeof MODES)[number]['id']) => {
    playClick();
    setText((prev) => convertTextCase(prev, id));
  };

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      playCopy();
      setCopiedMsg(label);
      setTimeout(() => setCopiedMsg(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text to transform..."
          className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900"
        />

        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => applyMode(m.id)}
              className="kova-press rounded-lg border border-slate-300 bg-white hover:border-[#2f7ec4] hover:text-[#2f7ec4] px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              {m.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void copyText(text, 'Text copied!')}
            className="kova-press ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-4 py-1.5 text-xs font-semibold text-white"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy text
          </button>
        </div>
      </div>

      <div className="space-y-3 border-t border-slate-200 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Classic Text Emoticons (Kaomoji)</h3>
          {copiedMsg && (
            <span className="text-xs font-medium text-emerald-700">{copiedMsg}</span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {KAOMOJI.map((emo) => (
            <button
              key={emo}
              type="button"
              onClick={() => void copyText(emo, `Copied ${emo}`)}
              className="kova-press rounded-lg border border-slate-200 bg-slate-50/70 hover:border-[#2f7ec4] hover:bg-sky-50 px-3 py-2.5 text-sm text-slate-800 truncate"
            >
              {emo}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
