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
  useSupplierBankAccountMutations,
  useSupplierBankAccounts,
} from "../hooks/use-suppliers";
import type { SupplierBankAccount } from "../types/supplier.types";
import { BankAccountsEditor } from "./bank-accounts-editor";

function emptyBankAccount(isDefault: boolean): SupplierBankAccount {
  return {
    bank_name: "",
    account_holder: "",
    account_number: "",
    card_number: "",
    sheba_number: "",
    is_default: isDefault,
  };
}

export function SupplierBankAccountsPanel({ supplierId }: { supplierId: number }) {
  const { data: accounts, isLoading } = useSupplierBankAccounts(supplierId);
  const { create, update, remove } = useSupplierBankAccountMutations(supplierId);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierBankAccount | null>(null);
  const [draft, setDraft] = useState<SupplierBankAccount[]>([
    emptyBankAccount(true),
  ]);

  const openAdd = () => {
    setEditing(null);
    setDraft([
      emptyBankAccount(!(accounts ?? []).some((account) => account.is_default)),
    ]);
    setOpen(true);
  };

  const openEdit = (account: SupplierBankAccount) => {
    setEditing(account);
    setDraft([{ ...account }]);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setEditing(null);
  };

  const save = () => {
    const account = draft[0];
    if (
      !account ||
      !account.bank_name.trim() ||
      !account.account_holder.trim() ||
      !account.account_number.trim() ||
      !account.card_number.trim() ||
      !account.sheba_number.trim()
    ) {
      toast.error("تمام فیلدهای حساب بانکی الزامی است");
      return;
    }
    const payload = {
      bank_name: account.bank_name,
      account_holder: account.account_holder,
      account_number: account.account_number,
      card_number: account.card_number,
      sheba_number: account.sheba_number,
      is_default: account.is_default,
    };
    const onSuccess = () => {
      toast.success(editing ? "حساب بانکی بروزرسانی شد" : "حساب بانکی افزوده شد");
      close();
    };
    const onError = (error: unknown) => toast.error(formatApiError(error));

    if (editing?.id) {
      update.mutate({ id: editing.id, payload }, { onSuccess, onError });
    } else {
      create.mutate(payload, { onSuccess, onError });
    }
  };

  const handleDelete = (account: SupplierBankAccount) => {
    if (!account.id) return;
    if (!confirm("آیا از حذف این حساب بانکی اطمینان دارید؟")) return;
    remove.mutate(account.id, {
      onSuccess: () => toast.success("حساب بانکی حذف شد"),
      onError: (error) => toast.error(formatApiError(error)),
    });
  };

  return (
    <SectionCard title="حساب‌های بانکی">
      <div className="mb-3 flex justify-end">
        <Button type="button" variant="primary" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          افزودن حساب
        </Button>
      </div>

      {isLoading ? (
        <p className="py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
      ) : (accounts ?? []).length === 0 ? (
        <p className="py-6 text-center text-xs text-gray-400">حسابی ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {(accounts ?? []).map((account) => (
            <div
              key={account.id ?? account.account_number}
              className="flex flex-wrap items-center gap-3 py-3"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {account.bank_name}
                  {account.account_holder ? ` - ${account.account_holder}` : ""}
                </p>
                <p className="text-xs text-gray-500" dir="ltr">
                  {account.account_number}
                  {account.card_number ? ` ● ${account.card_number}` : ""}
                  {account.sheba_number ? ` ● ${account.sheba_number}` : ""}
                </p>
              </div>
              {account.is_default && <Badge tone="green">پیش‌فرض</Badge>}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => openEdit(account)}
                aria-label="ویرایش حساب"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-600"
                onClick={() => handleDelete(account)}
                aria-label="حذف حساب"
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
        title={editing ? "ویرایش حساب بانکی" : "افزودن حساب بانکی"}
        size="lg"
      >
        <div className="space-y-4">
          <BankAccountsEditor value={draft} onChange={setDraft} single />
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
