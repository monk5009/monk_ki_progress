import { useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronRight,
  Lock,
  RotateCcw,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { FeedbackEntry, LanguageCode, ToolDefinition } from '../types/registry';
import { getCategoryById } from '../data/categories';
import { getToolById } from '../data/tools';
import { getUiStrings } from '../utils/i18n';
import { submitFeedback } from '../utils/storage';
import { ToolIcon } from '../utils/icons';
import { playClick, playCopy } from '../utils/sounds';
import { useGsapPanelEnter } from '../hooks/useGsapReveal';

interface ToolShellProps {
  tool: ToolDefinition;
  language: LanguageCode;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onNavigate: (path: string) => void;
  onReset?: () => void;
  shareQueryParams?: string;
  children: React.ReactNode;
}

export function ToolShell({
  tool,
  language,
  isFavorite,
  onToggleFavorite,
  onNavigate,
  onReset,
  shareQueryParams,
  children,
}: ToolShellProps) {
  const t = getUiStrings(language);
  const category = getCategoryById(tool.categoryId);
  const relatedTools = tool.relatedToolIds
    .map((id) => getToolById(id))
    .filter((item): item is ToolDefinition => Boolean(item && item.implementationStatus === 'implemented'));

  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>('idle');
  const [feedbackStep, setFeedbackStep] = useState<'prompt' | 'details' | 'done'>('prompt');
  const [feedbackSolved, setFeedbackSolved] = useState<boolean>(true);
  const [feedbackReason, setFeedbackReason] = useState<NonNullable<FeedbackEntry['reason']>>('incorrect_result');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const workspaceRef = useRef<HTMLElement>(null);
  useGsapPanelEnter(workspaceRef, tool.id);

  const handleShare = async () => {
    const baseUrl = `${window.location.origin}/${tool.slug}`;
    const url = shareQueryParams ? `${baseUrl}?${shareQueryParams}` : baseUrl;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${tool.name} — Kova`,
          text: tool.shortDescription,
          url,
        });
        setShareState('shared');
        setTimeout(() => setShareState('idle'), 2000);
        return;
      } catch {
        // User cancelled or browser rejected — fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      playCopy();
      setShareState('copied');
      setTimeout(() => setShareState('idle'), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleFeedbackSubmit = (solved: boolean, customMessage?: string) => {
    submitFeedback({
      toolId: tool.id,
      toolName: tool.name,
      solved,
      reason: solved ? undefined : feedbackReason,
      message: (customMessage ?? feedbackMessage).trim(),
    });
    setFeedbackMessage('');
    setFeedbackStep('done');
  };

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-5 py-5 sm:py-6">
      <div className="rounded-[4px] border border-[#dadde2] dark:border-slate-800 bg-white dark:bg-slate-900 px-5 sm:px-8 py-6 sm:py-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        {/* Breadcrumbs & quick sibling shortcuts */}
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#edf0f4] dark:border-slate-800">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  playClick();
                  onNavigate('/');
                }}
                className="text-[#2f7ec4] dark:text-sky-400 hover:underline transition-colors"
              >
              Home
            </a>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li>
            <a
              href={`/categories?category=${tool.categoryId}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/categories?category=${tool.categoryId}`);
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {category?.name ?? 'Tools'}
            </a>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
            <li className="text-slate-800 dark:text-slate-200 font-medium" aria-current="page">
              {tool.name}
            </li>
          </ol>
          {relatedTools.length > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs">
              {relatedTools.slice(0, 3).map((rel) => (
                <a
                  key={rel.id}
                  href={`/${rel.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    playClick();
                    onNavigate(`/${rel.slug}`);
                  }}
                  className="rounded-full border border-[#d4e3f3] dark:border-slate-700 px-2.5 py-0.5 text-[#2f7ec4] dark:text-sky-300 hover:bg-[#f2f8ff] dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {rel.name}
                </a>
              ))}
            </div>
          )}
        </nav>

      {/* Tool Heading & Primary Controls */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {tool.name}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            {tool.shortDescription}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            aria-pressed={isFavorite}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[40px] whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
            <span>{isFavorite ? t.saved : t.save}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[40px] whitespace-nowrap shrink-0"
          >
            {shareState === 'idle' ? (
              <Share2 className="w-3.5 h-3.5" />
            ) : (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
            <span>{shareState === 'copied' ? 'Link copied' : shareState === 'shared' ? 'Shared' : t.share}</span>
          </button>

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[40px] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.reset}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Tool Workspace */}
      <section ref={workspaceRef} aria-label={`${tool.name} workspace`} className="mt-6 rounded-xl border border-[#e3e7ec] bg-white p-4 sm:p-6">
        {children}
      </section>

      {/* Honest Privacy Note */}
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{tool.privacyNote}</span>
      </p>

      {/* Instructions, Examples & Limitations */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">{t.howToUse}</h2>
          <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-400 list-decimal list-inside leading-relaxed">
            {tool.howToUse.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">{t.examples}</h2>
          <ul className="space-y-3 text-sm">
            {tool.examples.map((ex, i) => (
              <li key={i} className="space-y-0.5">
                <p className="font-medium text-slate-800 dark:text-slate-200">{ex.label}</p>
                <p className="text-slate-600 dark:text-slate-400">
                  {ex.input} → <span className="font-mono text-xs text-slate-900 dark:text-slate-100">{ex.output}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">{t.limitations}</h2>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed list-disc list-inside">
            {tool.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">{t.relatedTools}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedTools.map((rel) => (
              <a
                key={rel.id}
                href={`/${rel.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/${rel.slug}`);
                }}
                className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <ToolIcon name={rel.iconName} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{rel.name}</p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{rel.shortDescription}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* User Feedback */}
      <section className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 p-5 sm:p-6">
        {feedbackStep === 'prompt' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.feedbackPrompt}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFeedbackSolved(true);
                  handleFeedbackSubmit(true, '');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500 transition-colors min-h-[40px]"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{t.feedbackYes}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFeedbackSolved(false);
                  setFeedbackStep('details');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-amber-500 transition-colors min-h-[40px]"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>{t.feedbackNo}</span>
              </button>
            </div>
          </div>
        )}

        {feedbackStep === 'details' && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              handleFeedbackSubmit(feedbackSolved);
            }}
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Tell us what went wrong so we can improve {tool.name}.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="fb-reason" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Topic
                </label>
                <select
                  id="fb-reason"
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value as NonNullable<FeedbackEntry['reason']>)}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="incorrect_result">Incorrect result</option>
                  <option value="confusing_instructions">Confusing instructions</option>
                  <option value="bug">Something broke / bug</option>
                  <option value="missing_feature">Missing feature</option>
                  <option value="new_tool_request">Request a related tool</option>
                </select>
              </div>
              <div>
                <label htmlFor="fb-msg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Details (saved locally for admin review)
                </label>
                <input
                  id="fb-msg"
                  type="text"
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder="Describe what happened..."
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-4 py-2 text-xs font-semibold text-white min-h-[40px]"
              >
                Send feedback
              </button>
              <button
                type="button"
                onClick={() => setFeedbackStep('prompt')}
                className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white min-h-[40px]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {feedbackStep === 'done' && (
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>Thank you. Your feedback was saved in this browser&apos;s workspace log.</span>
          </p>
        )}
      </section>
      </div>
    </div>
  );
}
