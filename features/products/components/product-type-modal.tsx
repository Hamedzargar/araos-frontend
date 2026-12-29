"use client";

import { Printer, Package } from "lucide-react";
import { Modal } from "@/components/ui/modal";

interface ProductTypeModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (type: "general" | "printed") => void;
}

const options = [
  {
    type: "general" as const,
    title: "کالای عمومی",
    description: "کالای عمومی با مشخصات فیزیکی (وزن، ابعاد، واحد اندازه‌گیری)",
    icon: Package,
  },
  {
    type: "printed" as const,
    title: "چاپی",
    description: "آیتم چاپی با جنس، واحد متریال و سایز مشخص (جعبه / غیر جعبه)",
    icon: Printer,
  },
];

export function ProductTypeModal({ open, onClose, onSelect }: ProductTypeModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="انتخاب نوع کالا" description="ابتدا نوع کالا را انتخاب کنید">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.type}
              type="button"
              onClick={() => onSelect(opt.type)}
              className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 p-6 text-center transition-colors hover:border-main-500 hover:bg-main-50"
            >
              <Icon className="h-8 w-8 text-main-600" />
              <span className="text-base font-semibold text-gray-900">
                {opt.title}
              </span>
              <span className="text-xs text-gray-500">{opt.description}</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}