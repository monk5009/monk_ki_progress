import { useState } from 'react';
import { Copy } from 'lucide-react';
import { base64ToUtf8, utf8ToBase64 } from '../utils/marketToolsLogic';
import { playClick, playCopy } from '../utils/sounds';

type Tab = 'base64' | 'url' | 'hash';

export function Base64UrlEncoder() {
  const [tab, setTab] = useState<Tab>('base64');
  const [input, setInput] = useState('Hello Kova! Free browser tools.');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runAction = async (fn: () => string | Promise<string>) => {
    setError(null);
    playClick();
    try {
      const result = await fn();
      setOutput(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not convert input.');
    }
  };

  const hashSha256 = async (text: string) => {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const copyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      playCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['base64', 'Base64'],
            ['url', 'URL Encode'],
            ['hash', 'SHA-256 Hash'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              playClick();
              setTab(id);
              setError(null);
            }}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium ${
              tab === id ? 'bg-[#2f7ec4] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <textarea
        rows={4}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste text here..."
        className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-sm text-slate-900"
      />

      <div className="flex flex-wrap gap-2">
        {tab === 'base64' && (
          <>
            <button
              type="button"
              onClick={() => void runAction(() => utf8ToBase64(input))}
              className="kova-press rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-4 py-2 text-sm font-semibold text-white"
            >
              Encode Base64
            </button>
            <button
              type="button"
              onClick={() => void runAction(() => base64ToUtf8(input))}
              className="kova-press rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Decode Base64
            </button>
          </>
        )}
        {tab === 'url' && (
          <>
            <button
              type="button"
              onClick={() => void runAction(() => encodeURIComponent(input))}
              className="kova-press rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-4 py-2 text-sm font-semibold text-white"
            >
              URL Encode
            </button>
            <button
              type="button"
              onClick={() => void runAction(() => decodeURIComponent(input))}
              className="kova-press rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
            >
              URL Decode
            </button>
          </>
        )}
        {tab === 'hash' && (
          <button
            type="button"
            onClick={() => void runAction(() => hashSha256(input))}
            className="kova-press rounded-lg bg-[#2f7ec4] hover:bg-[#2166a6] px-4 py-2 text-sm font-semibold text-white"
          >
            Generate SHA-256
          </button>
        )}
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Output</span>
            <button
              type="button"
              onClick={() => void copyOutput()}
              className="inline-flex items-center gap-1 font-medium text-[#2f7ec4] hover:underline"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy output'}
            </button>
          </div>
          <textarea
            rows={4}
            readOnly
            value={output}
            className="w-full rounded-xl border border-[#c9dcf0] bg-[#f4f9ff] p-3.5 font-mono text-sm text-slate-900 select-all"
          />
        </div>
      )}
    </div>
  );
}
