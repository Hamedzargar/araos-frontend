import * as React from "react";

interface FieldProps {
  label: React.ReactNode;
  value?: React.ReactNode;
}

/** Compact label/value tile used inside SectionCards on detail screens. */
export function Field({ label, value }: FieldProps) {
  return (
    <div className="rounded-lg bg-gray-100 px-3 py-2">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-gray-900">{value || "—"}</p>
    </div>
  );
}
