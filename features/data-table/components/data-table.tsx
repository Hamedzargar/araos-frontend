'use client';

import { flexRender } from '@tanstack/react-table';
import type { RowData } from '@tanstack/react-table';
import { ChevronDown } from 'lucide-react';
import { DataTablePagination } from './data-table-pagination';
import type { DataTableProps } from '../types';

export type { DataTableProps };

export function DataTable<TData extends RowData>({
  table,
  isLoading = false,
  isNested = false,
  loadingMessage = 'در حال بارگذاری...',
  emptyMessage = 'نتیجه‌ای یافت نشد.',
}: DataTableProps<TData>) {
  const columnsCount = table.getAllColumns().length;
  const rows = table.getRowModel().rows;

  return (
    <div className="bg-white">
      <div className="relative overflow-x-auto">
        <table className="w-full text-right text-sm divide-y divide-gray-200">
          {/* Header */}
          <thead className="bg-gray-50 text-gray-700 uppercase border-t border-gray-200">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-6 py-3 font-semibold">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columnsCount}
                  className="h-24 text-center text-gray-500"
                >
                  {loadingMessage}
                </td>
              </tr>
            ) : rows.length > 0 ? (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  {row.getAllCells().map((cell, index) => {
                    const isFirstColumn = index === 0;

                    // Nesting depth padding for tree/hierarchical tables
                    const cellStyle =
                      isNested && isFirstColumn
                        ? { paddingRight: `${row.depth * 2 + 1.5}rem` }
                        : undefined;

                    return (
                      <td
                        key={cell.id}
                        className="px-6 py-4"
                        style={cellStyle}
                      >
                        {isNested && isFirstColumn && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              row.toggleExpanded();
                            }}
                            className={`ml-2 inline-flex h-5 w-5 items-center justify-center rounded align-middle text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200 ${
                              row.getCanExpand?.()
                                ? 'cursor-pointer'
                                : 'invisible'
                            }`}
                            aria-label={
                              row.getIsExpanded?.()
                                ? 'جمع کردن'
                                : 'باز کردن'
                            }
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-150 ${
                                row.getIsExpanded?.() ? '' : '-rotate-90'
                              }`}
                            />
                          </button>
                        )}
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columnsCount}
                  className="h-24 text-center text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <DataTablePagination table={table} />
    </div>
  );
}

