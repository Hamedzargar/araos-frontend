// features/data-table/lib/server-table.ts
"use client";

import { useState } from "react";
import {
  tableFeatures,
  rowPaginationFeature,
  createPaginatedRowModel,
  rowSortingFeature,
  createSortedRowModel,
  rowExpandingFeature,
  createExpandedRowModel,
  createColumnHelper,
  useTable,
} from "@tanstack/react-table";
import type {
  PaginationState,
  SortingState,
  ExpandedState,
  RowData,
} from "@tanstack/react-table";

/**
 * Single registration of everything our server-driven listings need:
 * manual pagination + manual sorting + row expansion (nested/tree rows).
 * Shared by every resource table so TanStack generics stay consistent
 * across features. Expansion is inert for flat tables without `subRows`.
 */
export const serverTableFeatures = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
});

export type ServerTableFeatures = typeof serverTableFeatures;

/** Typed column-helper factory bound to the shared features. */
export function createServerColumnHelper<TData extends RowData>() {
  return createColumnHelper<ServerTableFeatures, TData>();
}

interface UseServerTableOptions<TData extends RowData> {
  data: TData[];
  columns: unknown;
  totalRecords: number;
  pagination: PaginationState;
  sorting: SortingState;
  onPaginationChange: (pagination: PaginationState) => void;
  onSortingChange: (sorting: SortingState) => void;
  /** Controlled expanded state (tree tables). Defaults to internal state. */
  expanded?: ExpandedState;
  onExpandedChange?: (expanded: ExpandedState) => void;
  /**
   * Accessor for nested rows (tree tables). Defaults to `row.subRows`,
   * matching the shape produced by `buildSubRows()`.
   */
  getSubRows?: (
    originalRow: TData,
    index: number
  ) => ReadonlyArray<TData> | undefined;
}

/**
 * Wires a controlled, server-side paginated/sorted table instance with
 * client-side row expansion for nested (tree) data — pass `subRows` in the
 * row data. Column defs stay feature-owned; only the plumbing lives here.
 */
export function useServerTable<TData extends RowData>({
  data,
  columns,
  totalRecords,
  pagination,
  sorting,
  onPaginationChange,
  onSortingChange,
  expanded: expandedProp,
  onExpandedChange: onExpandedChangeProp,
  getSubRows: getSubRowsProp,
}: UseServerTableOptions<TData>) {
  const [internalExpanded, setInternalExpanded] = useState<ExpandedState>({});
  const expanded = expandedProp ?? internalExpanded;

  const handleExpandedChange: (updater: ExpandedState | ((prev: ExpandedState) => ExpandedState)) => void = (
    updater
  ) => {
    const next = typeof updater === "function" ? updater(expanded) : updater;
    if (onExpandedChangeProp) onExpandedChangeProp(next);
    else setInternalExpanded(next);
  };

  return useTable({
    features: serverTableFeatures,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    columns: columns as any,
    data,
    getSubRows:
      getSubRowsProp ??
      ((row) => (row as { subRows?: TData[] }).subRows),
    state: { pagination, sorting, expanded },
    manualPagination: true,
    pageCount: Math.max(1, Math.ceil(totalRecords / pagination.pageSize)),
    rowCount: totalRecords,
    onPaginationChange: (updater) => {
      const nextState =
        typeof updater === "function" ? updater(pagination) : updater;
      onPaginationChange(nextState);
    },
    manualSorting: true,
    onSortingChange: (updater) => {
      const nextState =
        typeof updater === "function" ? updater(sorting) : updater;
      onSortingChange(nextState);
    },
    autoResetExpanded: false,
    onExpandedChange: handleExpandedChange,
  });
}

/** The concrete table instance type produced by useServerTable. */
export type ServerTable<TData extends RowData> = ReturnType<
  typeof useServerTable<TData>
>;