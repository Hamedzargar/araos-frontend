"use client";

// features/pre-invoices/components/shop-header.tsx
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Home,
  LayoutDashboard,
  LayoutGrid,
  Search,
  ShoppingCart,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { AraLogo } from "@/components/ui/ara-logo";
import { LinkButton } from "@/components/ui/link-button";
import { useBundleShopFilters } from "@/features/bundles/hooks/use-bundles";
import { cn } from "@/lib/utils";
import { useCart } from "../hooks/use-cart";

/** Storefront header for the full-bleed /shop surface (no dashboard chrome). */
export function ShopHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { itemCount } = useCart();
  const [term, setTerm] = useState("");
  // sady: دسته‌بندی‌های موجود روی محصولات برای منوی هدر
  const { data: shopFilters } = useBundleShopFilters();
  const categories = shopFilters?.categories ?? [];
  // sady: دسته‌بندی انتخاب‌شده فعلی از URL برای مشخص شدن در منو
  const activeCategory = searchParams.get("category");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = term.trim();
    router.push(
      trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop"
    );
  };

  // sady: هدر فروشگاه هنگام اسکرول ثابت می‌ماند
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white py-3">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-7">
          {/* sady: لوگوی کامل آراهنر به‌جای متن ساده */}
          <Link href="/shop" aria-label="آراهنر" className="shrink-0">
            <AraLogo className="h-9 w-auto text-gray-900" />
          </Link>
          <ul className="hidden items-center gap-7 text-sm font-medium text-gray-500 md:flex">
            <li>
              <Link
                href="/shop"
                className={cn(
                  "inline-flex items-center gap-1.5 transition-colors hover:text-gray-900",
                  pathname === "/shop" && "font-bold text-gray-900"
                )}
              >
                <Home className="h-4 w-4" />
                صفحه اصلی
              </Link>
            </li>
            <li>
              {/* sady: منوی «دسته‌بندی محصولات» از دسته‌بندی‌های bundleها */}
              <DropdownMenu
                align="start"
                className="min-w-[15rem] p-1.5"
                trigger={
                  <button
                    type="button"
                    className={cn(
                      "inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-gray-900",
                      activeCategory
                        ? "font-bold text-gray-900"
                        : "text-gray-500"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                    دسته‌بندی محصولات
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                }
              >
                {/* sady: آیتم‌ها با فاصله بیشتر، خط جداکننده و مشخص بودن گزینه انتخاب‌شده */}
                <DropdownMenuItem
                  active={!activeCategory}
                  className="border-b border-gray-100 px-3 py-2.5 text-sm last:border-0"
                  onClick={() => router.push("/shop")}
                >
                  همه دسته‌بندی‌ها
                </DropdownMenuItem>
                {categories.map((category) => (
                  <DropdownMenuItem
                    key={category.id}
                    active={activeCategory === String(category.id)}
                    className="border-b border-gray-100 px-3 py-2.5 text-sm last:border-0"
                    onClick={() =>
                      router.push(`/shop?category=${category.id}`)
                    }
                  >
                    {category.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenu>
            </li>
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
