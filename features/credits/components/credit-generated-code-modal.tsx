// features/credits/components/credit-generated-code-modal.tsx
"use client";

import { Copy } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

interface CreditGeneratedCodeModalProps {
  code: string | null;
  onClose: () => void;
}

export function CreditGeneratedCodeModal({
  code,
  onClose,
}: CreditGeneratedCodeModalProps) {
  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      toast.success("کد اعتبار کپی شد.");
    } catch {
      toast.error("کپی کد اعتبار ناموفق بود.");
    }
  };

  return (
    <Modal
      open={!!code}
      onClose={onClose}
      title="کد اعتبار صادر شد"
      description="این کد برای مصرف اعتبار در پرداخت سفارش استفاده می‌شود."
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-[#f8f9fa] p-4">
          <Button variant="outline" size="sm" onClick={copy}>
            <Copy className="h-4 w-4" />
            کپی
          </Button>
          <span className="font-mono text-lg font-bold" dir="ltr">
            {code}
          </span>
        </div>

        <div className="flex justify-end">
          <Button variant="default" onClick={onClose}>
            بستن
          </Button>
        </div>
      </div>
    </Modal>
  );
}
