import { Bookmark } from 'lucide-react';
import type { ToolDefinition } from '../types/registry';
import { getCategoryById } from '../data/categories';
import { ToolIcon } from '../utils/icons';

interface ToolCardProps {
  tool: ToolDefinition;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onOpen: (slug: string) => void;
}

export function ToolCard({ tool, isFavorite, onToggleFavorite, onOpen }: ToolCardProps) {
  const category = getCategoryById(tool.categoryId);
  const isPlanned = tool.implementationStatus !== 'implemented';

  return (
    <article className="group relative flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 transition-colors hover:border-blue-300 dark:hover:border-blue-700">
      <div className="flex items-start justify-between gap-3">
        <a
          href={`/${tool.slug}`}
          onClick={(e) => {
            e.preventDefault();
            onOpen(tool.slug);
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/60 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors"
          aria-hidden="true"
          tabIndex={-1}
        >
          <ToolIcon name={tool.iconName} className="w-5 h-5" />
        </a>

        {!isPlanned && (
          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            aria-label={isFavorite ? `Remove ${tool.name} from saved tools` : `Save ${tool.name}`}
            aria-pressed={isFavorite}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
              isFavorite
                ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <a
        href={`/${tool.slug}`}
        onClick={(e) => {
          e.preventDefault();
          onOpen(tool.slug);
        }}
        className="mt-4 flex flex-col flex-1 focus-visible:rounded-md"
      >
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {category?.shortName ?? 'Utility'}
          {isPlanned && (
            <>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>Planned (Release {tool.releaseBatch})</span>
            </>
          )}
        </p>
        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
          {tool.shortDescription}
        </p>
      </a>
    </article>
  );
}
