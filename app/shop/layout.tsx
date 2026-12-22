import { AdminAuthGuard } from "@/features/admin-auth/components/admin-auth-guard";
import { PermissionGuard } from "@/features/admin-auth/components/permission-guard";
import { DepartmentProvider } from "@/features/department/components/department-provider";
import { CartProvider } from "@/features/pre-invoices/components/cart-provider";
import { ShopHeader } from "@/features/pre-invoices/components/shop-header";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthGuard>
      <PermissionGuard
        permission={[
          "sales.shop.view",
          "sales.shop.manage",
          "sales.pre-invoices.manage",
        ]}
      >
        <DepartmentProvider>
          <CartProvider>
            <div className="min-h-screen bg-gray-50 text-gray-900">
              <ShopHeader />
              <main className="mx-auto max-w-[1200px] px-5 py-5">{children}</main>
            </div>
          </CartProvider>
        </DepartmentProvider>
      </PermissionGuard>
    </AdminAuthGuard>
  );
}
