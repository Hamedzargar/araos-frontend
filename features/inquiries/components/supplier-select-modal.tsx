"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/features/data-table";
import { useSupplierBank } from "../hooks/use-inquiries";
import { SupplierBankEntry } from "../types";

interface SupplierSelectModalProps {
  open: boolean;
  onClose: () => void;
  /** Supplier ids already attached to the inquiry (pre-checked). */
  selectedIds: number[];
  onSave: (entries: SupplierBankEntry[]) => void;
  /** Optional client-side filter (e.g. printed-only suppliers for printed products). */
  filterEntry?: (entry: SupplierBankEntry) => boolean;
}

/**
 * انتخاب تامین‌کننده‌های کالا — searchable supplier-bank picker. Returns the
 * full selected entry list; the caller decides what is new vs. already saved.
 */
export function SupplierSelectModal({
  open,
  onClose,
  selectedIds,
  onSave,
  filterEntry,
}: SupplierSelectModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const searchQuery = useDebouncedValue(searchTerm, 400);
  const { data, isLoading } = useSupplierBank(
    { search: searchQuery || undefined, per_page: 100 },
    open
  );
  const allBank = data?.data ?? [];
  const bank = filterEntry ? allBank.filter(filterEntry) : allBank;

  const [checked, setChecked] = useState<number[]>([]);
  const [prevOpen, setPrevOpen] = useState(open);

  // Reset the selection each time the modal opens.
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setChecked(selectedIds);
      setSearchTerm("");
    }
  }

  const toggle = (id: number) => {
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    const selected = bank.filter((entry) => checked.includes(entry.id));
    onSave(selected);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="انتخاب تامین‌کننده‌های کالا"
      size="lg"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="جستجو در بانک تامین‌کنندگان"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="max-h-80 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200">
          {isLoading ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">در حال بارگذاری...</p>
          ) : bank.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">تامین‌کننده‌ای یافت نشد.</p>
          ) : (
            bank.map((entry) => {
              const id = Number(entry.id);
              const isChecked = checked.includes(id);
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggle(id)}
                      className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
                      aria-label={`انتخاب ${entry.name}`}
                    />
                    <span className="text-sm font-medium text-gray-900">{entry.name}</span>
                  </div>
                  <span className="text-xs text-gray-600">
                    {entry.rating != null ? `امتیاز: ${entry.rating}` : "امتیاز: —"}
                  </span>
                  <span className="text-xs text-gray-500">
                    کارشناس تامین:{" "}
                    {entry.assigned_admin?.full_name ??
                      entry.specialist?.full_name ??
                      "-"}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button type="button" onClick={handleSave} disabled={checked.length === 0}>
            ذخیره تامین‌کننده‌ها
          </Button>
        </div>
      </div>
    </Modal>
  );
}