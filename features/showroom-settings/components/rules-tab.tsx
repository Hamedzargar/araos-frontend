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
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ShowroomRule } from "../types";
import {
  useShowroomRules,
  useShowroomSettingsMutations,
} from "../hooks/use-showroom-settings";
import { RuleForm } from "./rule-form";
import { SortableRuleItem } from "./sortable-rule-item";

/** Priority gap between adjacent rules (top = highest). */
const PRIORITY_STEP = 10;

export function RulesTab({ canManage = true }: { canManage?: boolean }) {
  const { data, isLoading } = useShowroomRules();
  const { deleteRule, reorderRules } = useShowroomSettingsMutations();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ShowroomRule | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // Highest priority first (the generator resolves overlaps in this order).
  const rules = [...(data ?? [])].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.id - b.id
  );

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (rule: ShowroomRule) => {
    setEditing(rule);
    setModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("آیا از حذف این قاعده اطمینان دارید؟")) {
      deleteRule.mutate(id, {
        onSuccess: () => toast.success("قاعده حذف شد"),
        onError: () => toast.error("خطا در حذف قاعده"),
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!canManage) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = rules.findIndex((r) => r.id === active.id);
    const newIndex = rules.findIndex((r) => r.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(rules, oldIndex, newIndex);
    const total = reordered.length;
    const updates = reordered
      .map((rule, index) => ({
        id: rule.id,
        priority: (total - index) * PRIORITY_STEP,
      }))
      .filter((update) => {
        const original = rules.find((r) => r.id === update.id);
        return (original?.priority ?? 0) !== update.priority;
      });

    if (updates.length === 0) return;
    reorderRules.mutate(updates, {
      onError: () => toast.error("خطا در ذخیره ترتیب"),
    });
  };

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            قانون جدید
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : rules.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          قاعده‌ای ثبت نشده است.
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={rules.map((rule) => rule.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {rules.map((rule) => (
                <SortableRuleItem
                  key={rule.id}
                  rule={rule}
                  canManage={canManage}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "ویرایش قانون" : "قانون جدید"}
        >
          <RuleForm initialData={editing} onDone={() => setModalOpen(false)} />
        </Modal>
      )}
    </div>
  );
}
