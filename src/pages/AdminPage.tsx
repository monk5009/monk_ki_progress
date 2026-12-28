import { useState } from 'react';
import { Shield, Trash2 } from 'lucide-react';
import type { AdminOverrides, LanguageCode, ToolDefinition } from '../types/registry';
import { CATEGORIES } from '../data/categories';
import {
  clearAllLocalData,
  deleteFeedback,
  getFeedbackEntries,
  getSearchEvents,
  getUsageRecords,
} from '../utils/storage';

interface AdminPageProps {
  allTools: ToolDefinition[];
  overrides: AdminOverrides;
  onUpdateOverrides: (next: AdminOverrides) => void;
}

export function AdminPage({ allTools, overrides, onUpdateOverrides }: AdminPageProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<'tools' | 'categories' | 'feedback' | 'searches' | 'seo'>('tools');
  const [feedback, setFeedback] = useState(() => getFeedbackEntries());
  const [searchEvents] = useState(() => getSearchEvents());
  const [usage] = useState(() => getUsageRecords());
  const [editingToolId, setEditingToolId] = useState<string>(allTools[0]?.id ?? '');
  const [seoTitleDraft, setSeoTitleDraft] = useState('');
  const [seoDescDraft, setSeoDescDraft] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-lg px-4 sm:px-6 py-16 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          <Shield className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Workspace Admin Foundation</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          This zero-backend admin foundation reads only real data collected inside your browser (feedback, search queries, usage counts, tool toggles, and SEO overrides). For public production deployments, place this route behind server-side authentication.
        </p>
        <button
          type="button"
          onClick={() => setUnlocked(true)}
          className="rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:opacity-90 min-h-[44px]"
        >
          Open local admin view
        </button>
      </div>
    );
  }

  const toggleToolEnabled = (toolId: string) => {
    const disabled = overrides.disabledToolIds.includes(toolId);
    const nextDisabled = disabled
      ? overrides.disabledToolIds.filter((id) => id !== toolId)
      : [...overrides.disabledToolIds, toolId];
    onUpdateOverrides({ ...overrides, disabledToolIds: nextDisabled });
  };

  const toggleLanguage = (code: LanguageCode) => {
    if (code === 'en') return; // Keep English always enabled
    const has = overrides.enabledLanguages.includes(code);
    const next = has
      ? overrides.enabledLanguages.filter((l) => l !== code)
      : [...overrides.enabledLanguages, code];
    onUpdateOverrides({ ...overrides, enabledLanguages: next });
  };

  const totalViews = Object.values(usage).reduce((sum, u) => sum + u.views, 0);
  const totalCompletions = Object.values(usage).reduce((sum, u) => sum + u.completions, 0);
  const zeroResultSearches = searchEvents.filter((s) => s.resultCount === 0);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Admin Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real browser-local metrics only. Zero fabricated traffic, ratings, or revenue figures.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            clearAllLocalData();
            setFeedback([]);
            onUpdateOverrides({ disabledToolIds: [], seoOverrides: {}, enabledLanguages: ['en', 'hi', 'es'] });
            setSavedMsg('Cleared local browser records.');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 min-h-[40px]"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset local data</span>
        </button>
      </div>

      {/* Real Local Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Implemented tools</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {allTools.filter((t) => t.implementationStatus === 'implemented').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Local tool views</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{totalViews}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed actions</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{totalCompletions}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Feedback entries</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{feedback.length}</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div role="tablist" aria-label="Admin sections" className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1.5">
        {([
          { id: 'tools', label: 'Tools & Status' },
          { id: 'categories', label: 'Categories (25)' },
          { id: 'feedback', label: `Feedback (${feedback.length})` },
          { id: 'searches', label: `Searches (${searchEvents.length})` },
          { id: 'seo', label: 'SEO & Languages' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold min-h-[38px] ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'tools' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Tool</th>
                <th className="px-4 py-3">Implementation</th>
                <th className="px-4 py-3">Testing</th>
                <th className="px-4 py-3 text-right">Local Views</th>
                <th className="px-4 py-3 text-right">Visible</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {allTools.map((tool) => {
                const isDisabled = overrides.disabledToolIds.includes(tool.id);
                return (
                  <tr key={tool.id}>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{tool.name}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400 capitalize">{tool.implementationStatus}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400 capitalize">{tool.testingStatus}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">{usage[tool.id]?.views ?? 0}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleToolEnabled(tool.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          isDisabled
                            ? 'border-red-300 text-red-700 dark:border-red-800 dark:text-red-300'
                            : 'border-emerald-300 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {isDisabled ? 'Disabled' : 'Enabled'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Live Tools</th>
                <th className="px-4 py-3 text-right">Planned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {CATEGORIES.map((c) => {
                const live = allTools.filter((t) => t.categoryId === c.id && t.implementationStatus === 'implemented').length;
                const planned = allTools.filter((t) => t.categoryId === c.id && t.implementationStatus !== 'implemented').length;
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5 text-slate-500">{c.order}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{c.name}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">{live}</td>
                    <td className="px-4 py-2.5 text-right text-slate-500">{planned}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="space-y-3">
          {feedback.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400 rounded-xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900">
              No feedback entries submitted yet in this browser.
            </p>
          ) : (
            feedback.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {entry.toolName} · {entry.solved ? 'Solved' : `Needs improvement (${entry.reason ?? 'general'})`} ·{' '}
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200">
                    {entry.message || (entry.solved ? 'User marked this tool as helpful.' : 'No additional comment.')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedback(deleteFeedback(entry.id))}
                  aria-label="Delete feedback entry"
                  className="p-2 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'searches' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Zero-result searches recorded locally: <strong className="tabular-nums">{zeroResultSearches.length}</strong>
          </p>
          {searchEvents.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400 rounded-xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900">
              No searches logged yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Query</th>
                    <th className="px-4 py-2.5 text-right">Results</th>
                    <th className="px-4 py-2.5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                  {searchEvents.map((ev, i) => (
                    <tr key={`${ev.timestamp}-${i}`}>
                      <td className="px-4 py-2 font-medium text-slate-900 dark:text-white">{ev.query}</td>
                      <td className="px-4 py-2 text-right text-slate-600 dark:text-slate-400">{ev.resultCount}</td>
                      <td className="px-4 py-2 text-right text-xs text-slate-500">{new Date(ev.timestamp).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">SEO Title &amp; Description Override</h2>
            <div>
              <label htmlFor="seo-tool" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tool</label>
              <select
                id="seo-tool"
                value={editingToolId}
                onChange={(e) => {
                  const id = e.target.value;
                  setEditingToolId(id);
                  const existing = overrides.seoOverrides[id];
                  const base = allTools.find((t) => t.id === id);
                  setSeoTitleDraft(existing?.title ?? base?.seo.title ?? '');
                  setSeoDescDraft(existing?.description ?? base?.seo.description ?? '');
                }}
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
              >
                {allTools.filter((t) => t.implementationStatus === 'implemented').map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="seo-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Custom title</label>
              <input
                id="seo-title"
                type="text"
                value={seoTitleDraft}
                onChange={(e) => setSeoTitleDraft(e.target.value)}
                placeholder="Page title (30–60 chars)"
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="seo-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Custom meta description</label>
              <textarea
                id="seo-desc"
                rows={3}
                value={seoDescDraft}
                onChange={(e) => setSeoDescDraft(e.target.value)}
                placeholder="Meta description (120–160 chars)"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateOverrides({
                  ...overrides,
                  seoOverrides: {
                    ...overrides.seoOverrides,
                    [editingToolId]: {
                      title: seoTitleDraft.trim() || undefined,
                      description: seoDescDraft.trim() || undefined,
                    },
                  },
                });
                setSavedMsg('Saved local SEO override.');
                setTimeout(() => setSavedMsg(''), 2500);
              }}
              className="rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-4 py-2 text-xs font-semibold text-white min-h-[40px]"
            >
              Save SEO override
            </button>
            {savedMsg && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{savedMsg}</p>}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="space-y-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Enabled Languages</h2>
              <div className="space-y-2 text-sm">
                {(['en', 'hi', 'es'] as const).map((code) => (
                  <label key={code} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={overrides.enabledLanguages.includes(code)}
                      disabled={code === 'en'}
                      onChange={() => toggleLanguage(code)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    <span>{code === 'en' ? 'English (default)' : code === 'hi' ? 'Hindi (Beta)' : 'Spanish (Beta)'}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Analytics &amp; Search Console Ready</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No external tracking scripts are loaded until you deploy with verified credentials.
              </p>
              <input
                type="text"
                value={overrides.searchConsoleVerification ?? ''}
                onChange={(e) => onUpdateOverrides({ ...overrides, searchConsoleVerification: e.target.value })}
                placeholder="Google Search Console verification token"
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
