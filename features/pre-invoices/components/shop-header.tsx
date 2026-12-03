"use client";

// features/pre-invoices/components/shop-header.tsx
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Search, ShoppingCart } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import { cn } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";

const NAV_ITEMS = [
  { label: "صفحه اصلی", href: "/shop" },
  { label: "کالاهای BOM", href: "/dashboard/products" },
  { label: "محصولات آراهنر", href: "/shop" },
];

/** Storefront header for the full-bleed /shop surface (no dashboard chrome). */
export function ShopHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { itemCount } = useCart();
  const [term, setTerm] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = term.trim();
    router.push(
      trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop"
    );
  };

  return (
    <header className="border-b border-gray-200 bg-white py-3">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-5">
          <Link href="/shop" className="text-lg font-bold text-gray-900">
            آراهنر
          </Link>
          <ul className="hidden gap-5 text-sm font-medium text-gray-500 md:flex">
            {NAV_ITEMS.map((item, index) => {
              const active =
                item.href === "/shop"
                  ? pathname === "/shop"
                  : pathname.startsWith(item.href);
              return (
                <li key={`${item.href}-${index}`}>
                  <Link
                    href={item.href}
                    className={cn(
                      "transition-colors hover:text-gray-900",
                      active && "font-bold text-gray-900"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          className="relative order-3 w-full md:order-none md:w-[350px]"
        >
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="جست‌وجوی نام، SKU و ..."
            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-gray-300 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="جست‌وجو"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        <div className="flex items-center gap-3">
          <LinkButton
            href="/dashboard"
            variant="outline"
            size="sm"
            className="h-10 rounded-full px-4"
          >
            <LayoutDashboard className="h-4 w-4" />
            داشبورد
          </LinkButton>
          <Link
            href="/shop/cart"
            aria-label="سبد خرید"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-main-600 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
