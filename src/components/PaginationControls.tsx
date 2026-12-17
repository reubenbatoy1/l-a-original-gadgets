import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationControlsProps {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  if (current > 3) pages.push('ellipsis');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function PaginationControls({
  page,
  pageSize,
  totalCount,
  totalPages,
  onPageChange,
}: PaginationControlsProps) {
  if (totalCount === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);
  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-surface-container-high bg-surface-container-lowest px-4 py-4 sm:flex-row sm:px-5">
      <p className="text-xs font-medium text-secondary tabular-nums">
        Showing <span className="font-bold text-on-surface">{startItem}</span> –{' '}
        <span className="font-bold text-on-surface">{endItem}</span> of{' '}
        <span className="font-bold text-on-surface">{totalCount}</span> items
      </p>

      <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Catalog pagination">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-surface-container-high bg-surface-container-lowest px-3 font-label text-xs font-bold text-on-surface transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {pageNumbers.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span key={`ellipsis-${idx}`} className="px-2 text-xs font-bold text-secondary">
              ...
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === page ? 'page' : undefined}
              className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 font-label text-xs font-bold tabular-nums transition-colors ${
                entry === page
                  ? 'bg-primary-container text-on-primary shadow-xs'
                  : 'border border-surface-container-high bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-surface-container-high bg-surface-container-lowest px-3 font-label text-xs font-bold text-on-surface transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
