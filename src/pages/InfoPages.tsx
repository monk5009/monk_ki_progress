import { useState } from 'react';
import { submitFeedback } from '../utils/storage';

export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Last updated: December 2026</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">1. Browser-first processing</h2>
        <p className="text-sm">
          All 56 utilities and 15 browser games on Kova process your data directly inside your web browser using JavaScript, HTML5 Canvas, Web Crypto, Web Audio, and the open-source pdf-lib library. Your images, PDFs, essays, JSON payloads, dates of birth, financial figures, and game scores are never uploaded to Kova servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">2. Local browser storage</h2>
        <p className="text-sm">
          Kova saves only your preferences (light/dark theme, language, ruler calibration, saved favourites) and optional recent history/feedback logs in your browser&apos;s localStorage. You can pause history tracking or clear all saved data anytime from the Saved page.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">3. External requests</h2>
        <p className="text-sm">
          No paid tracking APIs, third-party ad pixels, or hidden data brokers are active in this release. Typography files load from Google Fonts when online, and the service worker caches the app shell locally for offline access.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">4. File safety &amp; temporary memory</h2>
        <p className="text-sm">
          Image and PDF tools enforce safe size limits (25 MB for images, 40 MB per PDF) and automatically revoke temporary object URLs when you finish or leave a tool page.
        </p>
      </section>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Terms of Use</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Last updated: December 2026</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">1. Free everyday use</h2>
        <p className="text-sm">
          Kova provides free browser-based utilities for personal, educational, and everyday business calculations. Registration is not required for any core tool.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">2. Informational estimates</h2>
        <p className="text-sm">
          Calculators for EMI loans, GST/tax, and regional land units (such as Gaj and Marla) provide informational estimates based on clearly stated standard formulas. Always verify final tax filings, legal property deeds, and bank loan agreements with qualified local professionals.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">3. Keep your own backups</h2>
        <p className="text-sm">
          Always keep original copies of important images and PDF documents before compressing, resizing, or merging them in any tool.
        </p>
      </section>
    </article>
  );
}

const BRAND_CANDIDATES = [
  'Kova', 'Talo', 'Nema', 'Piko', 'Vero', 'Mina',
  'Lumo', 'Sora', 'Brio', 'Kilo', 'Tova', 'Rino',
  'Opaq', 'Nori', 'Deko', 'Faro', 'Zeta', 'Aven',
  'Seta', 'Vela', 'Kiro', 'Lina', 'Meko', 'Pora',
  'Tira', 'Ulo', 'Nava', 'Cova', 'Habi', 'Orin',
];

export function BrandPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-10 text-slate-700 dark:text-slate-300 leading-relaxed">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Kova Brand &amp; Architecture Guide
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
          Positioning: &ldquo;Everything useful. One simple place.&rdquo;
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Visual Identity</h2>
          <p className="text-sm">
            Kova uses a crisp geometric &ldquo;K&rdquo; mark inside a rounded cobalt square paired with a soft sky-blue focal node. Typography combines <strong>Plus Jakarta Sans</strong> for headings, <strong>DM Sans</strong> for readable everyday copy, and <strong>JetBrains Mono</strong> strictly for tabular numbers and code tools.
          </p>
          <div className="flex flex-wrap gap-3 pt-2 text-xs font-mono">
            <div className="flex items-center gap-2"><span className="h-6 w-6 rounded bg-[#1D4ED8] inline-block" /> #1D4ED8 Primary</div>
            <div className="flex items-center gap-2"><span className="h-6 w-6 rounded bg-[#0F172A] inline-block" /> #0F172A Ink</div>
            <div className="flex items-center gap-2"><span className="h-6 w-6 rounded bg-[#F8FAFC] border border-slate-300 inline-block" /> #F8FAFC Canvas</div>
            <div className="flex items-center gap-2"><span className="h-6 w-6 rounded bg-[#15803D] inline-block" /> #15803D Success</div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Brand Personality</h2>
          <ul className="space-y-1.5 text-sm list-disc list-inside">
            <li>Calm, clear, and zero-jargon for first-time internet users.</li>
            <li>Fast, accurate, and dependable for daily professionals.</li>
            <li>Private by design—honest about what runs locally and what does not.</li>
            <li>Global from day one with metric/imperial and regional unit support.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">30 Global Brand Name Candidates Considered</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Note: Live domain-registrar availability checking is not available in this browser environment. Verify trademark and .com/.app/.org availability with a registrar before commercial launch.
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-sm">
          {BRAND_CANDIDATES.map((name) => (
            <div
              key={name}
              className={`rounded-lg border px-3 py-2 text-center ${
                name === 'Kova'
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {name}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-6 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">How to Add a New Tool Safely</h2>
        <ol className="space-y-1.5 text-sm list-decimal list-inside">
          <li>Add pure calculation/conversion logic in <code className="font-mono text-xs">src/utils/</code> and write unit tests.</li>
          <li>Create an independent React component in <code className="font-mono text-xs">src/tools/YourTool.tsx</code>.</li>
          <li>Register its lazy import inside <code className="font-mono text-xs">src/tools/ToolRenderer.tsx</code>.</li>
          <li>Add its metadata, synonyms, examples, and SEO tags in <code className="font-mono text-xs">src/data/tools.ts</code> and switch status to <code className="font-mono text-xs">implemented</code> once tested.</li>
          <li>Append the new URL slug to <code className="font-mono text-xs">public/sitemap.xml</code>.</li>
        </ol>
      </section>
    </article>
  );
}

export function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6 text-slate-700 leading-relaxed">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">About Kova</h1>
        <p className="mt-1 text-sm text-slate-500">Global utilities &amp; classic browser games — zero clutter, zero paid APIs.</p>
      </div>
      <section className="space-y-3 text-sm">
        <p>
          Kova is built to solve everyday problems quickly in any modern browser. Whether you need to shrink a photo under 100 KB, calculate compound interest, convert regional land units, format JSON, or unwind with a quick round of 2048 or Sudoku, everything opens instantly without sign-ups or uploads.
        </p>
        <p>
          Every live tool and game is tested before publishing. Upcoming roadmap items are clearly labeled as planned so you never land on an empty or broken page.
        </p>
      </section>
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {[
          { val: '56', label: 'Live Utilities' },
          { val: '15', label: 'Playable Games' },
          { val: '26', label: 'Categories' },
          { val: '$0', label: 'Paid APIs' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
            <p className="text-2xl font-bold text-slate-900 tabular-nums">{stat.val}</p>
            <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </section>
    </article>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState<'new_tool_request' | 'bug' | 'other'>('new_tool_request');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitFeedback({
      toolId: 'contact-form',
      toolName: name.trim() ? `Contact (${name.trim()})` : 'Contact Form',
      solved: true,
      reason: topic,
      message: message.trim(),
    });
    setSent(true);
    setMessage('');
    setName('');
  };

  return (
    <article className="mx-auto max-w-2xl px-4 sm:px-6 py-10 space-y-6 text-slate-700 leading-relaxed">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Contact &amp; Tool Requests</h1>
        <p className="mt-1 text-sm text-slate-500">
          Suggest a new utility, request a game, or report an issue. Messages are saved in your local workspace feedback log (no external email server is wired in this browser-only build).
        </p>
      </div>

      {sent ? (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 space-y-2">
          <p className="font-semibold">Thanks! Your note was saved locally.</p>
          <p className="text-xs text-emerald-700">You can review saved entries anytime inside the Workspace Admin page.</p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Send another note
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Name (optional)
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-xs font-semibold text-slate-700 mb-1">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as 'new_tool_request' | 'bug' | 'other')}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="new_tool_request">Request a new tool or game</option>
              <option value="bug">Report a bug</option>
              <option value="other">General feedback</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-msg" className="block text-xs font-semibold text-slate-700 mb-1">
              Message
            </label>
            <textarea
              id="contact-msg"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what utility or game would help you most..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#2f7ec4] hover:bg-[#23659f] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Save message
          </button>
        </form>
      )}
    </article>
  );
}

