import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cx } from '../utils/styles';

export default function Pagination({ page, pageCount, onPageChange }) {
  if (pageCount < 1) return null;
  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pageCount, start + 4);
  for (let number = Math.max(1, end - 4); number <= end; number += 1) pages.push(number);

  const buttonClass = (active) =>
    cx(
      'inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-semibold',
      active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100',
      'disabled:cursor-not-allowed disabled:opacity-40',
    );

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-500">
        Page {page} of {pageCount}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={buttonClass(false)}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        {pages.map((number) => (
          <button
            key={number}
            type="button"
            className={buttonClass(number === page)}
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onPageChange(number)}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          className={buttonClass(false)}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
