"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Mail, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";
import {
  adminLoginSchema,
  type AdminLoginFormValues,
} from "@/features/admin-auth/schemas/admin-auth.schema";
import { useAdminLogin } from "@/features/admin-auth/hooks/use-admin-auth-mutations";
import { ADMIN_AUTH_QUERY_KEY } from "@/features/admin-auth/hooks/use-admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { FormField } from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { toEnglishDigits } from "@/lib/utils";

export function AdminLoginForm() {
  const [forgotOpen, setForgotOpen] = useState(false);
  const loginMutation = useAdminLogin();
  const queryClient = useQueryClient();
  const router = useRouter();

  const form = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { watch, setValue } = form;

  const onSubmit = (data: AdminLoginFormValues) => {
    loginMutation.mutate(data, {
      onSuccess: (response) => {
        toast.success(response.message || "با موفقیت وارد شدید");
        if (response.admin) {
          // Login response already carries the admin profile; seed the cache
          // directly so navigating to the dashboard doesn't need /me
          queryClient.setQueryData(ADMIN_AUTH_QUERY_KEY, response.admin);
        } else {
          // No profile in response; let the dashboard fetch it via /me
          queryClient.invalidateQueries({ queryKey: ADMIN_AUTH_QUERY_KEY });
        }

        // Redirect to admin dashboard
        router.push("/dashboard");
      },
      onError: (error) => {
        const message =
          (error as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "اطلاعات ورود نامعتبر است";

        // Set server error on form
        form.setError("root", {
          type: "manual",
          message,
        });
      },
    });
  };

  return (
    <>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full space-y-4"
        noValidate
      >
      {/* Root/General Error Message */}
      {form.formState.errors.root && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {form.formState.errors.root.message}
        </div>
      )}

      {/* Email Field */}
      <FormField
        label="ایمیل"
        htmlFor="admin-email"
        error={form.formState.errors.email?.message}
      >
        <Input
          id="admin-email"
          type="email"
          placeholder="name@example.com"
          dir="ltr"
          rightIcon={<Mail className="h-4 w-4" />}
          {...form.register("email")}
        />
      </FormField>

      {/* Password Field */}
      <FormField
        label="رمز عبور"
        htmlFor="admin-password"
        error={form.formState.errors.password?.message}
        hint={
          // sady: کلیک روی «فراموشی رمز عبور؟» مودال Better Call Sohrab! را باز می‌کند
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="text-xs text-zinc-500 hover:text-zinc-900"
          >
            فراموشی رمز عبور؟
          </button>
        }
      >
        {/* sady: تبدیل ارقام فارسی/عربی رمز عبور به لاتین هنگام تایپ */}
        <PasswordInput
          id="admin-password"
          placeholder="••••••••"
          dir="ltr"
          autoComplete="current-password"
          {...form.register("password")}
          value={watch("password") ?? ""}
          onChange={(e) =>
            setValue("password", toEnglishDigits(e.target.value), {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      </FormField>

      {/* Submit Button */}
        <Button
          type="submit"
          disabled={loginMutation.isPending}
          className="w-full"
        >
          <span>{loginMutation.isPending ? "در حال ورود..." : "ورود"}</span>
          <ArrowRight className="h-4 w-4 rotate-180" />
        </Button>
      </form>

      {/* sady: مودال فراموشی رمز عبور — کلیک روی متن آن را می‌بندد */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="فراموشی رمز عبور"
      >
        <div className="flex items-center justify-center py-6">
          <button
            type="button"
            dir="ltr"
            onClick={() => setForgotOpen(false)}
            className="cursor-pointer text-center text-3xl font-extrabold tracking-tight text-slate-900 transition-colors hover:text-slate-600"
          >
            Better Call Sohrabi
          </button>
        </div>
      </Modal>
    </>
  );
}