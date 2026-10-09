"use client";

// features/data-table/hooks/use-data-table-params.ts
import { useState } from "react";
import type {
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import { useDebouncedValue } from "./use-debounced-value";

export interface UseDataTableParamsOptions {
  defaultPageSize?: number;
  defaultSortBy?: string;
  defaultSortDir?: "asc" | "desc";
  /** Milliseconds before the live search term is pushed to the API. */
  searchDebounceMs?: number;
}

/**
 * Single source of truth for the state a server-driven DataTable needs:
 * pagination, sorting, debounced search and trash toggle. Page resets
 * automatically whenever filtering changes.
 */
export function useDataTableParams({
  defaultPageSize = 10,
  defaultSortBy = "id",
  defaultSortDir = "desc",
  searchDebounceMs = 400,
}: UseDataTableParamsOptions = {}) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  });
  const [sorting, setSorting] = useState<SortingState>([
    { id: defaultSortBy, desc: defaultSortDir === "desc" },
  ]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isTrash, setIsTrash] = useState(false);

  const searchQuery = useDebouncedValue(searchTerm, searchDebounceMs);

  const resetToFirstPage = () =>
    setPagination((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    );

  // Any change in filtering invalidates the current page.
  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    resetToFirstPage();
  };

  const toggleTrash = () => {
    setIsTrash((prev) => !prev);
    resetToFirstPage();
  };

  const handlePaginationChange = (next: PaginationState) =>
    setPagination(next);

  const handleSortingChange = (next: SortingState) => setSorting(next);

  return {
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
    sortBy: sorting[0]?.id ?? defaultSortBy,
    sortDir: sorting[0]?.desc ? ("desc" as const) : ("asc" as const),
    searchQuery: searchQuery || undefined,
    isTrash,
    searchTerm,
    setSearchTerm: handleSearchChange,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
    toggleTrash,
    resetToFirstPage,
  };
}
