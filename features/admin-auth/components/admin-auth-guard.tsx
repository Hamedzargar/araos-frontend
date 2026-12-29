"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { useHasToken } from "@/features/admin-auth/hooks/use-has-token";

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasToken = useHasToken();
  const { isLoading } = useAdminAuth();

  useEffect(() => {
    if (hasToken === false) {
      router.replace("/login");
    }
  }, [hasToken, router]);

  if (hasToken !== true || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  return <>{children}</>;
}
