import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CheckoutProvider } from "@/features/pre-invoices/components/checkout-provider";
import { CheckoutSteps } from "@/features/pre-invoices/components/checkout-steps";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CheckoutProvider>
      <div className="space-y-6">
        <div className="space-y-3">
          <Link
            href="/shop/cart"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-900 transition-colors hover:text-gray-600"
          >
            <ArrowRight className="h-4 w-4" />
            بازگشت
          </Link>
          <CheckoutSteps />
        </div>
        {children}
      </div>
    </CheckoutProvider>
  );
}
