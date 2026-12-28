"use client";

import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Loader2, Plus } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FilterPills } from "@/components/ui/filter-pills";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { Tabs } from "@/components/ui/tabs";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { formatApiError } from "@/lib/api-error";
import {
  useRejectionReasonList,
  useRejectionReasonMutations,
} from "../hooks/use-rejection-reasons";
import {
  REJECTION_REASON_CONTEXTS,
  rejectionReasonContextLabel,
  type RejectionReason,
} from "../types";
import { RejectionReasonForm } from "./rejection-reason-form";
import { SortableRejectionReasonItem } from "./sortable-rejection-reason-item";

type StatusFilter = "all" | "active" | "inactive";

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "همه وضعیت‌ها" },
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];

const CONTEXT_TABS = REJECTION_REASON_CONTEXTS.map((item) => ({
  key: item.value,
  label: item.label,
}));

interface RejectionReasonsPageProps {
  /** Renders without its own page header when hosted inside the settings panel. */
  embedded?: boolean;
}

export function RejectionReasonsPage({
  embedded = false,
}: RejectionReasonsPageProps = {}) {
  const { data: permissions } = usePermissions();
  const canManage = can(permissions, "approvals.reasons.manage");

  const [activeContext, setActiveContext] = useState<string>(
    REJECTION_REASON_CONTEXTS[0]?.value ?? "supplier"
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RejectionReason | null>(null);

  const { data, isLoading } = useRejectionReasonList({
    context: activeContext,
    is_active:
      statusFilter === "all" ? undefined : statusFilter === "active",
    per_page: 100,
  });
  const { update, remove, reorder } = useRejectionReasonMutations();

  const reasons = data?.data ?? [];
  const sorted = [...reasons].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (reason: RejectionReason) => {
    setEditing(reason);
    setOpen(true);
  };

  const handleToggleActive = (reason: RejectionReason, checked: boolean) => {
    update.mutate(
      {
        id: reason.id,
        payload: {
          title: reason.title,
          is_active: checked,
          sort_order: reason.sort_order,
        },
      },
      {
        onSuccess: () => toast.success("وضعیت ذخیره شد"),
        onError: (error) =>
          toast.error(formatApiError(error, "خطا در ذخیره وضعیت")),
      }
    );
  };

  const handleDelete = (reason: RejectionReason) => {
    if (
      !confirm(
        `حذف دلیل «${reason.title}»؟ این مورد از لیست‌ها حذف می‌شود اما سوابق قبلی حفظ می‌شوند.`
      )
    ) {
      return;
    }
    remove.mutate(reason.id, {
      onSuccess: () => toast.success("دلیل رد حذف شد"),
      onError: (error) =>
        toast.error(formatApiError(error, "خطا در حذف دلیل رد")),
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!canManage) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sorted.findIndex((reason) => reason.id === active.id);
    const newIndex = sorted.findIndex((reason) => reason.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(sorted, oldIndex, newIndex);
    const updates = reordered
      .map((reason, index) => ({
        reason,
        sort_order: index + 1,
      }))
      .filter(
        ({ reason, sort_order }) => (reason.sort_order ?? 0) !== sort_order
      )
      .map(({ reason, sort_order }) => ({
        id: reason.id,
        payload: {
          title: reason.title,
          is_active: reason.is_active,
          sort_order,
        },
      }));

    if (updates.length === 0) return;
    reorder.mutate(updates, {
      onError: (error) =>
        toast.error(formatApiError(error, "خطا در ذخیره ترتیب")),
    });
  };

  const defaultSortOrder =
    sorted.length > 0
      ? Math.max(...sorted.map((reason) => reason.sort_order ?? 0)) + 1
      : 1;

  return (
    <div className="w-full space-y-6">
      {!embedded && (
        <PageHeader
          title="دلایل رد"
          description="مدیریت دلایل رد، ترتیب نمایش و وضعیت فعال بودن برای هر زمینه"
        >
          {canManage && (
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              افزودن دلیل رد
            </Button>
          )}
        </PageHeader>
      )}

      <Tabs
        items={CONTEXT_TABS}
        value={activeContext}
        onChange={setActiveContext}
        variant="content"
        className="flex-wrap"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">{sorted.length} دلیل</span>
          {embedded && canManage && (
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              افزودن دلیل رد
            </Button>
          )}
        </div>
      </div>

      <SectionCard title={rejectionReasonContextLabel(activeContext)}>
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : sorted.length === 0 ? (
          <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
            دلیلی یافت نشد.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sorted.map((reason) => reason.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {sorted.map((reason) => (
                  <SortableRejectionReasonItem
                    key={reason.id}
                    reason={reason}
                    canManage={canManage}
                    toggling={update.isPending}
                    onToggleActive={handleToggleActive}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </SectionCard>

      {canManage && (
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={editing ? "ویرایش دلیل رد" : "افزودن دلیل رد"}
          description={editing?.title}
        >
          <RejectionReasonForm
            key={editing?.id ?? `new-${activeContext}`}
            initialData={editing}
            defaultContext={activeContext}
            defaultSortOrder={defaultSortOrder}
            onDone={() => setOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
