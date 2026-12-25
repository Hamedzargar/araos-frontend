"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { ActionIcon } from "@/components/ui/action-icon";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Toggle } from "@/components/ui/toggle";
import {
  canManageMarketingSettings,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useInputSourceMutations,
  useInputSources,
} from "../hooks/use-input-sources";
import type { InputSource } from "../types";
import { InputSourceForm } from "./input-source-form";

export function InputSourceSection({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const { data, isLoading } = useInputSources({ per_page: 100 });
  const { update } = useInputSourceMutations();
  const { data: permissions } = usePermissions();
  const canManage = canManageMarketingSettings(permissions);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InputSource | null>(null);

  const sources = data?.data ?? [];

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (source: InputSource) => {
    setEditing(source);
    setModalOpen(true);
  };

  return (
    <div className="w-full space-y-6">
      {embedded ? (
        canManage && (
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              منبع جدید
            </Button>
          </div>
        )
      ) : (
        <PageHeader
          title="منابع ورودی"
          description="مدیریت منابع ورودی لید و کانال‌های آشنایی مشتریان"
        >
          {canManage && (
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              منبع جدید
            </Button>
          )}
        </PageHeader>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : sources.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          کانالی ثبت نشده است.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sources.map((source) => (
            <div
              key={source.id}
              className="rounded-xl border border-gray-200 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">
                    {source.name}
                  </p>
                  {source.description && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {source.description}
                    </p>
                  )}
                  {source.score != null && (
                    <p className="mt-1 text-xs text-gray-500">
                      امتیاز: {source.score}
                    </p>
                  )}
                </div>
                {canManage && (
                  <ActionIcon
                    icon={Pencil}
                    label="ویرایش"
                    tone="blue"
                    onClick={() => openEdit(source)}
                  />
                )}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-xs text-gray-500">وضعیت</span>
                <Toggle
                  checked={source.is_active}
                  disabled={!canManage}
                  onChange={(checked) =>
                    update.mutate(
                      {
                        id: source.id,
                        payload: {
                          name: source.name,
                          description: source.description ?? "",
                          is_active: checked,
                          score: source.score ?? null,
                        },
                      },
                      {
                        onSuccess: () => toast.success("وضعیت ذخیره شد"),
                        onError: () => toast.error("خطا در ذخیره وضعیت"),
                      }
                    )
                  }
                  label={source.is_active ? "فعال" : "غیرفعال"}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "ویرایش منبع" : "منبع جدید"}
        >
          <InputSourceForm
            initialData={editing}
            onDone={() => setModalOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
