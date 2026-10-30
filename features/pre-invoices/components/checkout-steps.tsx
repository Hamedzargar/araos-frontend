"use client";

// features/pre-invoices/components/checkout-steps.tsx
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "delivery", label: "تعیین زمان و نوع ارسال", href: "/shop/checkout/delivery" },
  { key: "financial", label: "اطلاعات مالی", href: "/shop/checkout/financial" },
  { key: "review", label: "بازبینی سفارش و صدور فاکتور", href: "/shop/checkout/review" },
];

/** Checkout progress pills (active step derived from the route). */
export function CheckoutSteps() {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {STEPS.map((step) => {
        const active = pathname.startsWith(step.href);
        return (
          <span
            key={step.key}
            className={cn(
              "rounded-full px-4 py-1.5 font-medium",
              active
                ? "bg-gray-200 text-gray-700"
                : "bg-gray-100 text-gray-500"
            )}
          >
            {step.label}
          </span>
        );
      })}
    </div>
  );
}
