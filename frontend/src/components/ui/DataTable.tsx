import React, { useState, useMemo, useCallback } from 'react';
import clsx from 'clsx';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';

/* ── Column definition ─────────────────────────────────────── */

export interface Column<T> {
  /** Property key on the row object */
  key: keyof T & string;
  /** Visible header text */
  header: string;
  /** Custom cell renderer */
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  /** Whether this column is sortable (requires parent `sortable` to be true) */
  sortable?: boolean;
}

/* ── Component props ───────────────────────────────────────── */

export interface DataTableProps<T> {
  /** Row data */
  data: T[];
  /** Column definitions */
  columns: Column<T>[];
  /** Enable column sorting */
  sortable?: boolean;
  /** Enable search filtering */
  searchable?: boolean;
  /** Placeholder for the search input */
  searchPlaceholder?: string;
  /** Message or element shown when data is empty */
  emptyMessage?: string;
  /** Enable pagination with the given page size */
  pagination?: number;
  /** Row click handler */
  onRowClick?: (row: T) => void;
  /** Show loading skeleton */
  loading?: boolean;
  /** Number of skeleton rows to show while loading */
  loadingRows?: number;
  /** Additional CSS classes */
  className?: string;
}

/* ── Sort direction type ───────────────────────────────────── */

type SortDir = 'asc' | 'desc';

/* ── Component ─────────────────────────────────────────────── */

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  sortable = false,
  searchable = false,
  searchPlaceholder = 'Search…',
  emptyMessage = 'No data available',
  pagination,
  onRowClick,
  loading = false,
  loadingRows = 5,
  className,
}: DataTableProps<T>) {
  /* ── State ─────────────────────────────────────────────── */
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<(keyof T & string) | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  /* ── Search filtering ──────────────────────────────────── */
  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return val != null && String(val).toLowerCase().includes(q);
      }),
    );
  }, [data, search, columns]);

  /* ── Sorting ───────────────────────────────────────────── */
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  /* ── Pagination ────────────────────────────────────────── */
  const pageSize = pagination ?? sorted.length;
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paged = useMemo(() => {
    if (!pagination) return sorted;
    const start = (safePage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, pagination, safePage, pageSize]);

  const showingStart = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingEnd = Math.min(safePage * pageSize, sorted.length);

  /* ── Handlers ──────────────────────────────────────────── */
  const handleSort = useCallback(
    (key: keyof T & string) => {
      if (sortKey === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortKey(key);
        setSortDir('asc');
      }
      setCurrentPage(1);
    },
    [sortKey],
  );

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      setCurrentPage(1);
    },
    [],
  );

  /* ── Aria sort value ───────────────────────────────────── */
  const ariaSortValue = (
    colKey: keyof T & string,
  ): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== colKey) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  /* ── Page numbers to render ────────────────────────────── */
  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, safePage - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);
    start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  /* ── Render ────────────────────────────────────────────── */
  return (
    <div className={clsx('w-full', className)}>
      {/* Search bar */}
      {searchable && (
        <div className="mb-4">
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className={clsx(
                'w-full pl-10 pr-4 py-2 text-sm rounded-xl',
                'bg-surface-elevated border border-border text-foreground placeholder:text-foreground-muted',
                'focus:outline-none focus:ring-2 focus:ring-ring/60 focus:border-primary',
                'transition-colors duration-200',
              )}
            />
          </div>
        </div>
      )}

      {/* Table wrapper — horizontal scroll on mobile */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-elevated border-b border-border">
              {columns.map((col) => {
                const isSortable = sortable && col.sortable !== false;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={isSortable ? ariaSortValue(col.key) : undefined}
                    className={clsx(
                      'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-foreground-muted',
                      isSortable && 'cursor-pointer select-none hover:text-foreground',
                    )}
                    onClick={isSortable ? () => handleSort(col.key) : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {isSortable && sortKey === col.key && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className={clsx(
                            'transition-transform duration-200 motion-reduce:transition-none',
                            sortDir === 'desc' && 'rotate-180',
                          )}
                        >
                          <polyline points="18 15 12 9 6 15" />
                        </svg>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {/* Loading skeleton */}
            {loading &&
              Array.from({ length: loadingRows }).map((_, rowIdx) => (
                <tr key={`skel-${rowIdx}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton height="1rem" rounded="sm" />
                    </td>
                  ))}
                </tr>
              ))}

            {/* Data rows */}
            {!loading &&
              paged.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={clsx(
                    'transition-colors duration-200 motion-reduce:transition-none',
                    onRowClick && 'cursor-pointer hover:bg-surface-elevated/60',
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-4 py-3 text-foreground whitespace-nowrap"
                    >
                      {col.render
                        ? col.render(row[col.key], row)
                        : row[col.key] != null
                          ? String(row[col.key])
                          : '—'}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>

        {/* Empty states */}
        {!loading && sorted.length === 0 && (
          <div className="py-2">
            {search.trim() ? (
              <EmptyState
                icon="search"
                title="No results found"
                description={`No items match "${search}". Try a different search term.`}
              />
            ) : (
              <EmptyState
                icon="inbox"
                title={emptyMessage}
              />
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && !loading && sorted.length > 0 && (
        <div className="flex items-center justify-between mt-4 text-sm text-foreground-muted">
          <span>
            Showing {showingStart}–{showingEnd} of {sorted.length}
          </span>

          <nav aria-label="Table pagination" className="inline-flex items-center gap-1">
            {/* Previous */}
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className={clsx(
                'px-2.5 py-1.5 rounded-lg transition-colors duration-200',
                'focus-visible:ring-2 focus-visible:ring-ring/60',
                safePage <= 1
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-surface-elevated hover:text-foreground',
              )}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {/* Page numbers */}
            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setCurrentPage(num)}
                aria-current={num === safePage ? 'page' : undefined}
                className={clsx(
                  'min-w-[2rem] px-2 py-1.5 rounded-lg text-center transition-colors duration-200',
                  'focus-visible:ring-2 focus-visible:ring-ring/60',
                  num === safePage
                    ? 'bg-primary text-background font-semibold'
                    : 'hover:bg-surface-elevated hover:text-foreground',
                )}
              >
                {num}
              </button>
            ))}

            {/* Next */}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className={clsx(
                'px-2.5 py-1.5 rounded-lg transition-colors duration-200',
                'focus-visible:ring-2 focus-visible:ring-ring/60',
                safePage >= totalPages
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-surface-elevated hover:text-foreground',
              )}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
