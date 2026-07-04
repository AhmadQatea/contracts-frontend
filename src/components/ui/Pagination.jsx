import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useTranslation } from '../../i18n/useTranslation';

export default function Pagination({ page, totalPages, onPageChange, totalItems, pageSize }) {
  const { t } = useTranslation();

  if (totalPages <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex items-center justify-between pt-4 border-t border-border mt-4">
      <p className="text-sm text-text-muted">
        {t('pagination.showing', { from, to, total: totalItems })}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={cn(
            'p-2 rounded-lg transition-colors cursor-pointer',
            page <= 1 ? 'text-text-muted/40 cursor-not-allowed' : 'text-text-muted hover:bg-surface hover:text-white'
          )}
        >
          <ChevronLeft size={16} className="rtl:rotate-180" />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
          .reduce((acc, p, idx, arr) => {
            if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
            acc.push(p);
            return acc;
          }, [])
          .map((p, i) =>
            p === '...' ? (
              <span key={`ellipsis-${i}`} className="px-2 text-text-muted">...</span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className={cn(
                  'min-w-8 h-8 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                  page === p ? 'bg-primary text-white' : 'text-text-muted hover:bg-surface hover:text-white'
                )}
              >
                {p}
              </button>
            )
          )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={cn(
            'p-2 rounded-lg transition-colors cursor-pointer',
            page >= totalPages ? 'text-text-muted/40 cursor-not-allowed' : 'text-text-muted hover:bg-surface hover:text-white'
          )}
        >
          <ChevronRight size={16} className="rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}
