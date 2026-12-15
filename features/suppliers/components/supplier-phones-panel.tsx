"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { formatApiError } from "@/lib/api-error";
import {
  useSupplierPhoneMutations,
  useSupplierPhones,
} from "../hooks/use-suppliers";
import type { SupplierPhone } from "../types/supplier.types";
import { PhonesEditor } from "./phones-editor";

const PHONE_TYPE_LABELS: Record<string, string> = {
  phone: "همراه",
  fixed: "ثابت",
};

function emptyPhone(isDefault: boolean): SupplierPhone {
  return {
    type: "phone",
    number: "",
    extension: null,
    label: null,
    is_default: isDefault,
  };
}

export function SupplierPhonesPanel({ supplierId }: { supplierId: number }) {
  const { data: phones, isLoading } = useSupplierPhones(supplierId);
  const { create, update, remove } = useSupplierPhoneMutations(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierPhone | null>(null);
  const [draft, setDraft] = useState<SupplierPhone[]>([emptyPhone(true)]);

  const openAdd = () => {
    setEditing(null);
    setDraft([emptyPhone(!(phones ?? []).some((phone) => phone.is_default))]);
    setOpen(true);
  };

  const openEdit = (phone: SupplierPhone) => {
    setEditing(phone);
    setDraft([{ ...phone }]);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setEditing(null);
  };

  const save = () => {
    const phone = draft[0];
    if (!phone || !phone.number.trim()) {
      toast.error("شماره تماس الزامی است");
      return;
    }
    const payload = {
      type: phone.type,
      number: phone.number,
      extension: phone.extension ?? null,
      label: phone.label ?? null,
      is_default: phone.is_default,
    };
    const onSuccess = () => {
      toast.success(editing ? "شماره تماس بروزرسانی شد" : "شماره تماس افزوده شد");
      close();
    };
    const onError = (error: unknown) => toast.error(formatApiError(error));

    if (editing?.id) {
      update.mutate({ id: editing.id, payload }, { onSuccess, onError });
    } else {
      create.mutate(payload, { onSuccess, onError });
    }
  };

  const handleDelete = (phone: SupplierPhone) => {
    if (!phone.id) return;
    if (!confirm("آیا از حذف این شماره تماس اطمینان دارید؟")) return;
    remove.mutate(phone.id, {
      onSuccess: () => toast.success("شماره تماس حذف شد"),
      onError: (error) => toast.error(formatApiError(error)),
    });
  };

  return (
    <SectionCard title="شماره‌های رابط">
      <div className="mb-3 flex justify-end">
        <Button type="button" variant="primary" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          افزودن شماره
        </Button>
      </div>

      {isLoading ? (
        <p className="py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
      ) : (phones ?? []).length === 0 ? (
        <p className="py-6 text-center text-xs text-gray-400">شماره‌ای ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {(phones ?? []).map((phone) => (
            <div
              key={phone.id ?? `${phone.type}-${phone.number}`}
              className="flex flex-wrap items-center gap-3 py-3"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900" dir="ltr">
                  {phone.number}
                  {phone.extension ? ` - ${phone.extension}` : ""}
                </p>
                <p className="text-xs text-gray-500">
                  {PHONE_TYPE_LABELS[phone.type] ?? phone.type}
                  {phone.label ? ` ● ${phone.label}` : ""}
                </p>
              </div>
              {phone.is_default && <Badge tone="green">پیش‌فرض</Badge>}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => openEdit(phone)}
                aria-label="ویرایش شماره"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-600"
                onClick={() => handleDelete(phone)}
                aria-label="حذف شماره"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={close}
        title={editing ? "ویرایش شماره تماس" : "افزودن شماره تماس"}
      >
        <div className="space-y-4">
          <PhonesEditor value={draft} onChange={setDraft} single />
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={close}>
              انصراف
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={save}
              disabled={create.isPending || update.isPending}
            >
              {create.isPending || update.isPending ? "در حال ثبت..." : "تایید"}
            </Button>
          </div>
        </div>
      </Modal>
    </SectionCard>
  );
}
