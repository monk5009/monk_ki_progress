import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import type { ToolDefinition } from '../types/registry';
import { getCategoryById } from '../data/categories';
import { searchTools } from '../utils/search';
import { getSearchHistory, recordSearch, clearSearchHistory } from '../utils/storage';
import { ToolIcon } from '../utils/icons';

interface SearchBarProps {
  tools: ToolDefinition[];
  placeholder?: string;
  onSelectTool: (slug: string) => void;
  onRequestMissingTool?: (query: string) => void;
  autoFocus?: boolean;
  size?: 'hero' | 'compact';
  externalQuery?: string;
  onExternalQueryConsumed?: () => void;
}

export function SearchBar({
  tools,
  placeholder = 'What do you want to do today?',
  onSelectTool,
  onRequestMissingTool,
  autoFocus = false,
  size = 'hero',
  externalQuery,
  onExternalQueryConsumed,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [history, setHistory] = useState<string[]>(() => getSearchHistory());
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (externalQuery) {
      setQuery(externalQuery);
      setOpen(true);
      setActiveIndex(0);
      inputRef.current?.focus();
      onExternalQueryConsumed?.();
    }
  }, [externalQuery, onExternalQueryConsumed]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(tools, query, 8);
  }, [tools, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const commitSelection = (slug: string, q?: string) => {
    const usedQuery = (q ?? query).trim();
    if (usedQuery) {
      recordSearch(usedQuery, results.length);
      setHistory(getSearchHistory());
    }
    setOpen(false);
    onSelectTool(slug);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    recordSearch(query.trim(), results.length);
    setHistory(getSearchHistory());
    if (results.length > 0) {
      const target = results[activeIndex] ?? results[0];
      if (target.tool.implementationStatus === 'implemented') {
        commitSelection(target.tool.slug);
      } else {
        setOpen(true);
      }
    } else {
      setOpen(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' && results.length > 0) {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length > 0) {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showDropdown = open && (query.trim().length > 0 || history.length > 0);

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" aria-label="Search tools">
        <div
          className={`flex items-center rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 transition-shadow focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-600/10 ${
            size === 'hero' ? 'h-14 sm:h-16 gap-2 sm:gap-3 px-3 sm:px-5 shadow-sm' : 'h-12 gap-2.5 px-3.5'
          }`}
        >
          <Search
            className={`${size === 'hero' ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-4 h-4'} text-slate-400 dark:text-slate-500 shrink-0`}
            aria-hidden="true"
          />
          <label htmlFor={`kova-search-${size}`} className="sr-only">
            {placeholder}
          </label>
          <input
            ref={inputRef}
            id={`kova-search-${size}`}
            type="search"
            autoFocus={autoFocus}
            autoComplete="off"
            value={query}
            onFocus={() => {
              setHistory(getSearchHistory());
              setOpen(true);
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`w-full min-w-0 bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none ${
              size === 'hero' ? 'text-[14px] sm:text-lg' : 'text-sm'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className={`inline-flex items-center justify-center rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold transition-colors whitespace-nowrap shrink-0 ${
              size === 'hero' ? 'h-9 sm:h-11 px-3.5 sm:px-5 text-xs sm:text-sm' : 'h-8 px-3 text-xs'
            }`}
          >
            Find
          </button>
        </div>
      </form>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden text-left"
        >
          {query.trim().length === 0 ? (
            <div className="p-3">
              <div className="flex items-center justify-between px-2 pb-1.5">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Recent searches
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearSearchHistory();
                    setHistory([]);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Clear
                </button>
              </div>
              <ul className="space-y-0.5">
                {history.map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        inputRef.current?.focus();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{term}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : results.length > 0 ? (
            <ul className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((hit, idx) => {
                const cat = getCategoryById(hit.tool.categoryId);
                const isPlanned = hit.tool.implementationStatus !== 'implemented';
                return (
                  <li key={hit.tool.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={idx === activeIndex}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => commitSelection(hit.tool.slug)}
                      className={`flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition-colors ${
                        idx === activeIndex
                          ? 'bg-blue-50/70 dark:bg-blue-950/40'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        <ToolIcon name={hit.tool.iconName} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {hit.tool.name}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                            {isPlanned ? `Planned · Release ${hit.tool.releaseBatch}` : cat?.shortName}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                          {hit.tool.shortDescription}
                        </p>
                        {hit.quickAnswer && (
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                            <span>Quick answer: {hit.quickAnswer}</span>
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 mt-2.5 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-6 text-center space-y-2.5">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matching tool for &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                Try everyday words like &ldquo;compress photo&rdquo;, &ldquo;merge PDF&rdquo;, &ldquo;percentage&rdquo;, or &ldquo;5 feet to cm&rdquo;.
              </p>
              {onRequestMissingTool && (
                <button
                  type="button"
                  onClick={() => {
                    recordSearch(query.trim(), 0);
                    onRequestMissingTool(query.trim());
                    setOpen(false);
                  }}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
                >
                  Request this tool
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
