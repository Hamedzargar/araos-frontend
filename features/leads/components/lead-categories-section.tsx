"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { Toggle } from "@/components/ui/toggle";
import {
  canManageMarketingSettings,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useLeadCategories,
  useLeadCategoryMutations,
} from "../hooks/use-leads";
import type { LeadCategory } from "../types";

export function LeadCategoriesSection({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const { data, isLoading } = useLeadCategories();
  const { createCategory, updateCategory, deleteCategory } =
    useLeadCategoryMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageMarketingSettings(permissions);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LeadCategory | null>(null);
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [score, setScore] = useState("");

  const openCreate = () => {
    setEditing(null);
    setName("");
    setIsActive(true);
    setScore("");
    setOpen(true);
  };

  const openEdit = (category: LeadCategory) => {
    setEditing(category);
    setName(category.name);
    setIsActive(category.is_active);
    setScore(category.score != null ? String(category.score) : "");
    setOpen(true);
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("نام دسته الزامی است");
      return;
    }
    let scoreValue: number | null = null;
    if (score.trim() !== "") {
      const value = Number(score);
      if (!Number.isInteger(value) || value < 0 || value > 10) {
        toast.error("امتیاز باید عدد صحیح بین ۰ تا ۱۰ باشد");
        return;
      }
      scoreValue = value;
    }
    if (editing) {
      updateCategory.mutate(
        {
          id: editing.id,
          payload: { name: trimmed, is_active: isActive, score: scoreValue },
        },
        {
          onSuccess: () => {
            toast.success("دسته ویرایش شد");
            setOpen(false);
          },
          onError: () => toast.error("خطا در ویرایش دسته"),
        }
      );
    } else {
      createCategory.mutate(
        { name: trimmed, is_active: isActive, score: scoreValue },
        {
          onSuccess: () => {
            toast.success("دسته ایجاد شد");
            setOpen(false);
          },
          onError: () => toast.error("خطا در ایجاد دسته"),
        }
      );
    }
  };

  const handleDelete = (category: LeadCategory) => {
    if (!confirm(`حذف دسته «${category.name}»؟`)) return;
    deleteCategory.mutate(category.id, {
      onSuccess: () => toast.success("دسته حذف شد"),
      onError: () => toast.error("خطا در حذف دسته"),
    });
  };

  return (
    <div className="w-full space-y-6">
      {embedded ? (
        canManage && (
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              دسته جدید
            </Button>
          </div>
        )
      ) : (
        <PageHeader
          title="دسته‌بندی درخواست‌ها"
          description="مدیریت دسته‌بندی درخواست‌های لید (Lead Categories)"
        >
          {canManage && (
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              دسته جدید
            </Button>
          )}
        </PageHeader>
      )}

      <SectionCard title="دسته‌ها">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-main-500" />
          </div>
        ) : (data ?? []).length === 0 ? (
          <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
            دسته‌ای ثبت نشده است.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {(data ?? []).map((category) => (
              <li
                key={category.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-900">
                    {category.name}
                  </span>
                  <span className="text-xs text-gray-400">{category.slug}</span>
                  {category.score != null && (
                    <span className="text-xs text-gray-500">
                      امتیاز: {category.score}
                    </span>
                  )}
                  <Badge tone={category.is_active ? "green" : "gray"}>
                    {category.is_active ? "فعال" : "غیرفعال"}
                  </Badge>
                </div>
                {canManage && (
                  <div className="flex items-center gap-1">
                    <ActionIcon
                      icon={Pencil}
                      label="ویرایش"
                      tone="blue"
                      onClick={() => openEdit(category)}
                    />
                    <ActionIcon
                      icon={Trash2}
                      label="حذف"
                      tone="red"
                      onClick={() => handleDelete(category)}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {canManage && (
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title={editing ? "ویرایش دسته" : "دسته جدید"}
        >
          <div className="space-y-4">
            <FormField label="نام دسته *">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField label="امتیاز (۰ تا ۱۰)">
              <Input
                type="number"
                dir="ltr"
                min={0}
                max={10}
                value={score}
                onChange={(e) => setScore(e.target.value)}
              />
            </FormField>
            <Toggle
              checked={isActive}
              onChange={setIsActive}
              label="فعال"
            />
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                انصراف
              </Button>
              <Button
                variant="primary"
                onClick={submit}
                disabled={createCategory.isPending || updateCategory.isPending}
              >
                {editing ? "ذخیره" : "ایجاد"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
