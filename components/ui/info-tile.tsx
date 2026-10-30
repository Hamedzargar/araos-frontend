import * as React from "react";
import { cn } from "@/lib/utils";

interface InfoTileProps {
  label: string;
  value?: React.ReactNode;
  className?: string;
}

/** Centered label/value tile on a muted background, used in detail grids. */
export function InfoTile({ label, value, className }: InfoTileProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-lg bg-gray-50 p-3 text-center",
        className
      )}
    >
      <span className="text-[11px] text-gray-500">{label}</span>
      <span className="text-sm font-bold text-gray-900">{value || "—"}</span>
    </div>
  );
}
