"use client";

import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  useDataTableParams,
  DataTableSearch,
} from "@/features/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { Modal } from "@/components/ui/modal";
import { ReferenceTable } from "./reference-table";
import { ReferenceForm, ReferenceField, ReferenceOption } from "./reference-form";
import type { ReferenceQueryParams, ReferenceRow } from "../types";
import { formatApiError } from "@/lib/api-error";

type ReferenceRowLike = ReferenceRow;

export interface MutateLike {
  isPending?: boolean;
  mutate: (
    variables: unknown,
    options?: { onSuccess?: () => void; onError?: (error: unknown) => void }
  ) => void;
}

export interface ReferenceSectionConfig {
  title: string;
  description: string;
  fields: ReferenceField[];
  editBasePath: string;
  /** When set, renders a "view profile" action linking to `${viewBasePath}/${id}`. */
  viewBasePath?: string;
  createOnly?: boolean;
  isNested?: boolean;
  /** When true, requests the eager-loaded tree (`tree: true`) from the API. */
  tree?: boolean;
  emptyMessage?: string;
  /** Legacy header "add" button linking to a create page (page-based resources only). */
  createHref?: string;
  createLabel?: string;
  /** When false, hides the create action (e.g. view-only settings permission). */
  canCreate?: boolean;
  /** Extra header actions rendered before the create button (e.g. import). */
  headerActions?: ReactNode;
  /** Query-key prefix used to invalidate lists after create/update. */
  resourceKey?: string;
  /** sady: محتوای اختیاری (مثل کارت‌های آمار) که زیر هدر و بالای جست‌وجو رندر می‌شود. */
  summary?: ReactNode;
  /** Extra controls rendered next to the search input (e.g. a status filter). */
  filterBar?: ReactNode;
  /** Full-width filter panel rendered between the search row and the table. */
  filterPanel?: ReactNode;
  /** Client-side row filter applied before rendering (e.g. status filtering). */
  filterRows?: (rows: ReferenceRow[]) => ReferenceRow[];
  /** Renders an extra "وضعیت" column. */
  renderStatus?: (row: ReferenceRow) => ReactNode;
  /** When true, the row's edit/delete actions render disabled. */
  isActionDisabled?: (row: ReferenceRow) => boolean;
  /** Per-row edit permission (defaults to allowed). */
  canEditRow?: (row: ReferenceRow) => boolean;
  /** Per-row delete permission (defaults to allowed). */
  canDeleteRow?: (row: ReferenceRow) => boolean;
  /** sady: هاید کردن ستون شناسه در جدول (داده id دست‌نخورده می‌ماند). */
  hideId?: boolean;
  /** Extra server-side query params (e.g. `department_id`). */
  extraParams?: Record<string, unknown>;
  useList: (params?: ReferenceQueryParams) => {
    data?: { data: ReferenceRowLike[]; meta?: { total?: number } };
    isLoading?: boolean;
  };
  useMutations: () => {
    delete?: {
      mutate: (
        id: number,
        options?: { onError?: (error: unknown) => void }
      ) => void;
    };
    create?: MutateLike;
    update?: MutateLike;
  };
}

export function ReferenceSection({
  title,
  description,
  fields,
  editBasePath,
  viewBasePath,
  createOnly = false,
  isNested = false,
  tree = false,
  emptyMessage,
  createHref,
  createLabel,
  canCreate = true,
  headerActions,
  resourceKey,
  summary,
  filterBar,
  filterPanel,
  filterRows,
  renderStatus,
  isActionDisabled,
  canEditRow,
  canDeleteRow,
  hideId,
  extraParams,
  useList,
  useMutations,
}: ReferenceSectionConfig) {
  const queryClient = useQueryClient();
  const mutations = useMutations();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<ReferenceRow | null>(null);
  const {
    page,
    perPage,
    sortBy,
    sortDir,
    searchQuery,
    searchTerm,
    setSearchTerm,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultSortBy: "id", defaultPageSize: 100 });

  const { data, isLoading } = useList({
    page,
    per_page: perPage,
    sort_by: sortBy as ReferenceQueryParams["sort_by"],
    sort_dir: sortDir,
    search: searchQuery,
    ...(tree ? { tree: true } : {}),
    ...(extraParams ?? {}),
  });

  const rows = (data?.data as ReferenceRow[]) || [];
  const visibleRows = filterRows ? filterRows(rows) : rows;
  // Reference endpoints return all rows (no pagination) — fall back to length.
  const totalRecords = data?.meta?.total ?? rows.length;

  const flattenRows = (items: ReferenceRow[]): ReferenceRow[] =>
    items.flatMap((r) => [
      r,
      ...flattenRows((r as unknown as { children?: ReferenceRow[] }).children ?? []),
    ]);

  // Auto-build parent/select options from the current list for `type: "select"`
  // fields (e.g. hierarchical brands). Kept out of the table's data shape.
  const selectColumns = fields.filter((f) => f.type === "select");
  const selectOptions: Record<string, ReferenceOption[]> = {};
  selectColumns.forEach((f) => {
    selectOptions[f.name] = flattenRows(rows)
      .filter((r) => r.id !== editingRow?.id)
      .map((r) => ({
        value: (r as unknown as { id: number }).id,
        label: (r as unknown as { name: string }).name,
      }));
  });

  const closeModal = () => {
    setModalOpen(false);
    setEditingRow(null);
  };

  const refresh = () => {
    if (resourceKey) {
      queryClient.invalidateQueries({ queryKey: [resourceKey] });
    }
    closeModal();
  };

  const handleDelete = (id: number) => {
    if (confirm(`آیا از حذف این مورد اطمینان دارید؟`)) {
      mutations.delete?.mutate(id, {
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  const handleSubmit = (values: Record<string, unknown>) => {
    if (editingRow) {
      mutations.update?.mutate(
        { id: editingRow.id, payload: values },
        {
          onSuccess: () => {
            toast.success("با موفقیت بروزرسانی شد");
            refresh();
          },
          onError: (e) => toast.error(formatApiError(e)),
        }
      );
    } else {
      mutations.create?.mutate(values, {
        onSuccess: () => {
          toast.success("با موفقیت ایجاد شد");
          refresh();
        },
        onError: (e) => toast.error(formatApiError(e)),
      });
    }
  };

  const table = (
    <ReferenceTable
      data={visibleRows}
      totalRecords={totalRecords}
      pagination={pagination}
      onPaginationChange={handlePaginationChange}
      sorting={sorting}
      onSortingChange={handleSortingChange}
      fields={fields}
      editBasePath={editBasePath}
      viewBasePath={viewBasePath}
      createOnly={createOnly}
      isNested={isNested}
      renderStatus={renderStatus}
      isActionDisabled={isActionDisabled}
      canEditRow={canEditRow}
      canDeleteRow={canDeleteRow}
      hideId={hideId}
      onEdit={
        createOnly || !mutations.update
          ? undefined
          : (row) => {
              setEditingRow(row);
              setModalOpen(true);
            }
      }
      onDelete={createOnly ? undefined : handleDelete}
      isLoading={isLoading}
      emptyMessage={emptyMessage}
    />
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader title={title} description={description}>
        {headerActions}
        {canCreate &&
          (mutations.create ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
            >
              <Plus className="h-4 w-4" />
              افزودن جدید
            </button>
          ) : createHref && createLabel ? (
            <Link
              href={createHref}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
            >
              <Plus className="h-4 w-4" />
              {createLabel}
            </Link>
          ) : null)}
      </PageHeader>

      {/* sady: کارت‌های آمار/خلاصه بالای نوار جست‌وجو */}
      {summary}

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <DataTableSearch value={searchTerm} onChange={setSearchTerm} placeholder="جست‌وجو..." />
        {filterBar && <div className="flex shrink-0 items-center gap-2">{filterBar}</div>}
      </div>

      {filterPanel && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          {filterPanel}
        </div>
      )}

      {table}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingRow ? "ویرایش" : "افزودن جدید"}
        description={
          editingRow
            ? (editingRow as unknown as { name?: string }).name ?? undefined
            : undefined
        }
      >
        <ReferenceForm
          fields={fields}
          initialData={editingRow}
          onSubmit={handleSubmit}
          isLoading={mutations.create?.isPending || mutations.update?.isPending}
          selectOptions={selectOptions}
        />
      </Modal>
    </div>
  );
}