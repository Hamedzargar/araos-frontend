"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { SettingGroup } from "../types";

interface ResetSettingsModalProps {
  open: boolean;
  onClose: () => void;
  group: SettingGroup;
  onConfirm: () => void;
  isLoading?: boolean;
}

/** Two-step confirmation before resetting a settings group. */
export function ResetSettingsModal({
  open,
  onClose,
  group,
  onConfirm,
  isLoading = false,
}: ResetSettingsModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const isPricing = group.key === "pricing";

  const close = () => {
    setStep(1);
    onClose();
  };

  const confirm = () => {
    onConfirm();
    setStep(1);
  };

  return (
    <Modal open={open} onClose={close} title="بازنشانی تنظیمات">
      {step === 1 ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              آیا از بازنشانی گروه «{group.label}» به مقادیر پیش‌فرض اطمینان
              دارید؟
            </p>
          </div>
          {isPricing && (
            <p className="text-xs text-red-600">
              هشدار: بازنشانی تنظیمات قیمت‌گذاری می‌تواند نرخ‌ها و محاسبات قیمت
              را تغییر دهد.
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={close}>
              انصراف
            </Button>
            <Button type="button" variant="default" onClick={() => setStep(2)}>
              ادامه
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>این عمل قابل بازگشت نیست. برای تایید نهایی، دوباره تایید کنید.</p>
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button type="button" variant="ghost" onClick={() => setStep(1)}>
              بازگشت
            </Button>
            <Button
              type="button"
              variant="default"
              onClick={confirm}
              disabled={isLoading}
            >
              {isLoading ? "در حال بازنشانی..." : "تایید نهایی و بازنشانی"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
