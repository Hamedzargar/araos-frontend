import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  className?: string;
  children: React.ReactNode;
}

/** Bordered white section with an optional title, shared across detail pages. */
export function SectionCard({ title, className, children }: SectionCardProps) {
  return (
    <div className={cn("rounded-xl border border-gray-200 p-5", className)}>
      {title && <h3 className="mb-3 text-base font-semibold text-gray-900">{title}</h3>}
      {children}
    </div>
  );
}
