"use client";

// features/data-table/components/data-table-pagination.tsx
import type { RowData } from "@tanstack/react-table";
import type { ServerTable } from "../lib/server-table";

export function DataTablePagination<TData extends RowData>({ table }: { table: ServerTable<TData> }) {
  const pageIndex = table.options.state?.pagination?.pageIndex ?? 0;
  const pageCount = table.getPageCount();

  const currentPage = pageIndex + 1;

  return (
    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 text-xs text-gray-600">
      <div>
        صفحه{' '}
        <span className="font-medium text-gray-900">
          {currentPage}
        </span>{' '}
        از{' '}
        <span className="font-medium text-gray-900">
          {pageCount}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
          type="button"
        >
          قبلی
        </button>
        <button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
          type="button"
        >
          بعدی
        </button>
      </div>
    </div>
  );
}
