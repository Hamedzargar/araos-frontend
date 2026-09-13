import { Lock } from "lucide-react";
import { AdminLoginForm } from "@/features/admin-auth/components/admin-login-form";
import { AdminLoginRedirect } from "@/features/admin-auth/components/admin-login-redirect";

export default function LoginPage() {
  return (
    <AdminLoginRedirect>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-sm space-y-8">
          {/* Header */}
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-md">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
              صفحه ورود
            </h2>
            <p className="text-sm text-zinc-500">
              برای ادامه، اطلاعات حساب خود را وارد کنید
            </p>
          </div>

          {/* Form */}
          <AdminLoginForm />

          {/* Footer Link */}
          <p className="text-center text-xs text-zinc-500">
            حساب کاربری ندارید؟{" "}
            <a
              href="#"
              className="font-medium text-zinc-900 underline underline-offset-4"
            >
              ثبت نام کنید
            </a>
          </p>
        </div>
      </div>
    </AdminLoginRedirect>
  );
}