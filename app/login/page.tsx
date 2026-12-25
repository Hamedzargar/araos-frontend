import { AdminLoginForm } from "@/features/admin-auth/components/admin-login-form";
import { AdminLoginRedirect } from "@/features/admin-auth/components/admin-login-redirect";

export default function LoginPage() {
  return (
    <AdminLoginRedirect>
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
        {/* sady: پس‌زمینه گرید SVG بدون تصویر */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
        >
          <defs>
            <pattern
              id="login-grid"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path d="M28 0H0V28" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            </pattern>
            <radialGradient id="login-grid-fade" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id="login-grid-mask">
              <rect width="100%" height="100%" fill="url(#login-grid-fade)" />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="url(#login-grid)"
            mask="url(#login-grid-mask)"
          />
        </svg>

        {/* sady: کارت سفید مینیمال */}
        <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_12px_34px_rgba(15,23,42,0.08)]">
          {/* sady: نوار رنگی باریک بالای کارت */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-slate-900 via-slate-600 to-slate-300" />

          {/* Header */}
          <div className="mb-8 space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0f172a] shadow-md">
              {/* sady: فقط نشان لوگو (بدون متن) از logo.svg داخل همان باکس */}
              <svg
                viewBox="82 0 39 50"
                className="h-7 w-auto"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M108.046 10.9096L114.521 4.41529L111.581 1.46629C110.604 0.48694 109.328 0 108.052 0C106.775 0 105.499 0.48694 104.523 1.46629L101.582 4.41529L98.6424 1.46629C96.695 -0.48694 93.5368 -0.48694 91.584 1.46629L88.6439 4.41529L95.1132 10.9042L95.1241 10.9151H87.8585L82.2783 16.4192V49.646H120.892V10.9096H108.046ZM105.504 2.44564C106.186 1.76174 107.092 1.38422 108.052 1.38422C109.012 1.38422 109.923 1.76174 110.599 2.44564L112.563 4.41529L107.075 9.91935L102.564 5.39464L105.504 2.44564ZM116.708 45.4386H86.4675V18.1754L89.5767 15.1116H116.708V45.4441V45.4386Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              ورود به سامانه آرا
            </h2>
            <p className="text-sm text-slate-500">
              برای ادامه، اطلاعات حساب خود را وارد کنید
            </p>
          </div>

          {/* Form */}
          <AdminLoginForm />
        </div>
      </div>
    </AdminLoginRedirect>
  );
}
