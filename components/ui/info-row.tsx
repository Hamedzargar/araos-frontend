import * as React from "react";

interface InfoRowProps {
  label: React.ReactNode;
  value?: React.ReactNode;
  className?: string;
}

/** Label/value description row used across detail and profile screens. */
export function InfoRow({ label, value, className }: InfoRowProps) {
  return (
    <div
      className={
        className ??
        "flex items-center justify-between gap-4 border-b border-gray-100 py-2 text-sm last:border-0"
      }
    >
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || "—"}</span>
    </div>
  );
}
