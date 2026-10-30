import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  className?: string;
}

/** RTL breadcrumb trail; the last item is the current page. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="مسیر"
      className={cn(
        "flex flex-wrap items-center gap-2 text-xs text-gray-500",
        className
      )}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${index}`}>
            {index > 0 && <span className="text-gray-300">‹</span>}
            {item.href && !isLast ? (
              <Link href={item.href} className="transition-colors hover:text-gray-700">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "font-medium text-gray-800" : undefined}>
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
