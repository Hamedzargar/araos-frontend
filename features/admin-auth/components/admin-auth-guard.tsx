"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Loader2 } from "lucide-react";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasToken = !!Cookies.get(ADMIN_AUTH_COOKIE);
  const { isLoading } = useAdminAuth();

  useEffect(() => {
    if (!hasToken) {
      router.replace("/login");
    }
  }, [hasToken, router]);

  if (!hasToken || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return <>{children}</>;
}
