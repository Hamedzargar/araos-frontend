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
import { Loader2, Plus, Settings2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { Tabs } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import {
  canManageMarketingSettings,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { DataTableSearch, useDebouncedValue } from "@/features/data-table";
import { InputSourceSection } from "@/features/input-sources/components/input-source-section";
import { LeadCategoriesSection } from "@/features/leads/components/lead-categories-section";
import { formatApiError } from "@/lib/api-error";
import {
  useLeadOptionMutations,
  useLeadOptions,
  useLeadOptionTypes,
} from "../hooks/use-lead-options";
import {
  LEAD_OPTION_TABS,
  LEAD_OPTION_TABLE_TYPES,
  LEAD_OPTION_TYPE_LABELS,
  type LeadOption,
  type LeadOptionTabType,
  type LeadOptionType,
} from "../types";
import { SortableOptionItem } from "./sortable-option-item";

const TYPE_TABS = LEAD_OPTION_TABS.map((type) => ({
  key: type,
  label: LEAD_OPTION_TYPE_LABELS[type],
}));

function isTableType(type: LeadOptionTabType): boolean {
  return (LEAD_OPTION_TABLE_TYPES as readonly string[]).includes(type);
}

interface FormState {
  label: string;
  key: string;
  score: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY_FORM: FormState = {
  label: "",
  key: "",
  score: "",
  sort_order: "1",
  is_active: true,
};

export function LeadOptionsSection() {
  const { data: permissions } = usePermissions();
  const canManage = canManageMarketingSettings(permissions);

  const [activeType, setActiveType] = useState<LeadOptionTabType>("industry");
  const [searchTerm, setSearchTerm] = useState("");
  const search = useDebouncedValue(searchTerm, 400);
  const tableTab = isTableType(activeType);

  const { data: options = [], isLoading } = useLeadOptions(
    {
      type: tableTab ? undefined : (activeType as LeadOptionType),
      search: search.trim() || undefined,
    },
    !tableTab
  );
  const { data: types = [] } = useLeadOptionTypes();
  const { create, update, remove, reorder } = useLeadOptionMutations();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LeadOption | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const sorted = [...options].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id
  );
  const typeInfo = types.find((item) => item.type === activeType);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: String(sorted.length + 1),
    });
    setOpen(true);
  };

  const openEdit = (option: LeadOption) => {
    setEditing(option);
    setForm({
      label: option.label,
      key: option.key,
      score: option.score != null ? String(option.score) : "",
      sort_order: String(option.sort_order ?? 0),
      is_active: option.is_active,
    });
    setOpen(true);
  };

  const submit = () => {
    const label = form.label.trim();
    if (!label) {
      toast.error("عنوان گزینه الزامی است");
      return;
    }
    const key = form.key.trim();
    if (!editing && key && !/^[a-z0-9_]+$/.test(key)) {
      toast.error("کلید فقط می‌تواند شامل حروف کوچک انگلیسی، عدد و _ باشد");
      return;
    }
    if (!editing && key === "other") {
      toast.error("کلید «other» رزرو شده است");
      return;
    }
    let score: number | null = null;
    if (form.score.trim() !== "") {
      const value = Number(form.score);
      if (!Number.isInteger(value) || value < 0 || value > 10) {
        toast.error("امتیاز باید عدد صحیح بین ۰ تا ۱۰ باشد");
        return;
      }
      score = value;
    }
    const sortOrder = Number(form.sort_order || 0);
    if (!Number.isInteger(sortOrder)) {
      toast.error("ترتیب نمایش باید عدد صحیح باشد");
      return;
    }

    const onSuccess = () => {
      toast.success(editing ? "گزینه ویرایش شد" : "گزینه ایجاد شد");
      setOpen(false);
    };
    const onError = (error: unknown) =>
      toast.error(formatApiError(error, "خطا در ذخیره گزینه"));

    if (editing) {
      update.mutate(
        {
          id: editing.id,
          payload: {
            label,
            score,
            sort_order: sortOrder,
            is_active: form.is_active,
          },
        },
        { onSuccess, onError }
      );
    } else {
      create.mutate(
        {
          type: activeType as LeadOptionType,
          label,
          key: key || undefined,
          score,
          sort_order: sortOrder,
          is_active: form.is_active,
        },
        { onSuccess, onError }
      );
    }
  };

  const handleToggleActive = (option: LeadOption, checked: boolean) => {
    update.mutate(
      {
        id: option.id,
        payload: {
          label: option.label,
          score: option.score ?? null,
          sort_order: option.sort_order,
          is_active: checked,
        },
      },
      {
        onSuccess: () => toast.success("وضعیت ذخیره شد"),
        onError: (error) =>
          toast.error(formatApiError(error, "خطا در ذخیره وضعیت")),
      }
    );
  };

  const handleDelete = (option: LeadOption) => {
    if (!confirm(`حذف گزینه «${option.label}»؟`)) return;
    remove.mutate(option.id, {
      onSuccess: () => toast.success("گزینه حذف شد"),
      onError: (error) =>
        toast.error(formatApiError(error, "خطا در حذف گزینه")),
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!canManage) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sorted.findIndex((o) => o.id === active.id);
    const newIndex = sorted.findIndex((o) => o.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(sorted, oldIndex, newIndex);
    const updates = reordered
      .map((option, index) => ({
        option,
        sort_order: index + 1,
      }))
      .filter(({ option, sort_order }) => (option.sort_order ?? 0) !== sort_order)
      .map(({ option, sort_order }) => ({
        id: option.id,
        payload: {
          label: option.label,
          score: option.score ?? null,
          sort_order,
          is_active: option.is_active,
        },
      }));

    if (updates.length === 0) return;
    reorder.mutate(updates, {
      onError: (error) =>
        toast.error(formatApiError(error, "خطا در ذخیره ترتیب")),
    });
  };

  const isPending = create.isPending || update.isPending;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="گزینه‌های لید"
        description="مدیریت گزینه‌های کشویی لید و مشتری، امتیاز و ترتیب نمایش"
      >
        <LinkButton
          href="/dashboard/marketing/settings/scoring"
          variant="outline"
          size="sm"
        >
          <Settings2 className="h-4 w-4" />
          تنظیمات لید اسکورینگ
        </LinkButton>
        {canManage && !tableTab && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            افزودن {LEAD_OPTION_TYPE_LABELS[activeType]}
          </Button>
        )}
      </PageHeader>

      <Tabs
        items={TYPE_TABS}
        value={activeType}
        onChange={setActiveType}
        variant="content"
        className="flex-wrap"
      />

      {tableTab ? (
        activeType === "input_source" ? (
          <InputSourceSection embedded />
        ) : (
          <LeadCategoriesSection embedded />
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {typeInfo && (
                <>
                  {typeInfo.scored && (
                    <Badge tone="blue">
                      امتیازی (ضریب ×{typeInfo.coefficient})
                    </Badge>
                  )}
                  {typeInfo.allows_other && <Badge tone="amber">سایر</Badge>}
                  {typeInfo.allows_other &&
                    typeInfo.scored &&
                    typeInfo.other_score != null && (
                      <Badge tone="gray">
                        امتیاز سایر: {typeInfo.other_score}
                      </Badge>
                    )}
                  <span className="text-xs text-gray-500">
                    {typeInfo.options_count} گزینه
                  </span>
                </>
              )}
            </div>
            <DataTableSearch
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="جستجوی عنوان یا کلید..."
            />
          </div>

          <SectionCard title={LEAD_OPTION_TYPE_LABELS[activeType]}>
            {isLoading ? (
              <div className="flex h-32 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-main-500" />
              </div>
            ) : sorted.length === 0 ? (
              <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                گزینه‌ای یافت نشد.
              </p>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={sorted.map((option) => option.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {sorted.map((option) => (
                      <SortableOptionItem
                        key={option.id}
                        option={option}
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
        </>
      )}

      {canManage && !tableTab && (
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={
            editing
              ? `ویرایش ${LEAD_OPTION_TYPE_LABELS[activeType]}`
              : `افزودن ${LEAD_OPTION_TYPE_LABELS[activeType]}`
          }
        >
          <div className="space-y-4">
            <FormField label="عنوان *">
              <Input
                value={form.label}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, label: e.target.value }))
                }
              />
            </FormField>

            <FormField
              label="کلید"
              hint={
                editing
                  ? "کلید پس از ایجاد قابل تغییر نیست."
                  : "اختیاری؛ در صورت خالی بودن از عنوان ساخته می‌شود."
              }
            >
              <Input
                dir="ltr"
                disabled={Boolean(editing)}
                placeholder="مثلاً xlarge"
                value={form.key}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, key: e.target.value }))
                }
              />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="امتیاز (۰ تا ۱۰)">
                <Input
                  type="number"
                  dir="ltr"
                  min={0}
                  max={10}
                  value={form.score}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, score: e.target.value }))
                  }
                />
              </FormField>
              <FormField label="ترتیب نمایش">
                <Input
                  type="number"
                  dir="ltr"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sort_order: e.target.value,
                    }))
                  }
                />
              </FormField>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
              <span className="text-sm text-gray-700">وضعیت</span>
              <Toggle
                checked={form.is_active}
                onChange={(checked) =>
                  setForm((prev) => ({ ...prev, is_active: checked }))
                }
                label={form.is_active ? "فعال" : "غیرفعال"}
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                انصراف
              </Button>
              <Button variant="primary" onClick={submit} disabled={isPending}>
                {isPending ? "در حال ذخیره..." : "ذخیره"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
