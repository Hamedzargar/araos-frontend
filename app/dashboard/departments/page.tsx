import { Plus } from "lucide-react";
export default function DepartmentsPage() {
  return (
    <div class="min-h-screen bg-color-off p-4 sm:p-6 md:p-8 text-color-gray-900">

<div class="max-w-7xl mx-auto space-y-6">

<nav class="flex items-center gap-2 text-xs text-color-gray-500">

<span>داشبورد</span>

<Plus class="w-3.5 h-3.5 text-color-gray-400" />

<span>واحد منابع انسانی</span>

<Plus class="w-3.5 h-3.5 text-color-gray-400" />

<span class="text-color-gray-800">کاربران و نقش‌ها</span>

</nav>

<div class="flex flex-col md:flex-row md:items-center justify-between gap-4">

<div>

<h1 class="text-xl sm:text-2xl text-color-gray-900">کاربران و نقش‌های سازمانی</h1>

<p class="text-xs sm:text-sm text-color-gray-500 mt-1">مدیریت عضویت، نقش پایه و وضعیت دسترسی افراد</p>

</div>

<div class="flex items-center gap-3">

<button class="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-color-gray-800 bg-color-off text-xs sm:text-sm text-color-gray-900">

<Plus class="w-4 h-4" />

<span>تعریف واحد</span>

</button>

<button class="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-color-main text-color-off text-xs sm:text-sm">

<Plus class="w-4 h-4" />

<span>تعریف کاربر جدید</span>

</button>

</div>

</div>

<div class="border-b border-color-gray-200"></div>

<div class="flex justify-end">

<div class="inline-flex items-center p-1 rounded-xl border border-color-gray-800 bg-color-off">

<button class="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs text-color-gray-800">

<span class="w-4 h-4 rounded-full bg-color-gray-800 text-color-off flex items-center justify-center text-[10px]">۸</span>

<span>واحدها و نقش‌ها</span>

</button>

<button class="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-color-main text-color-off text-xs">

<span class="w-4 h-4 rounded-full bg-color-off text-color-main flex items-center justify-center text-[10px]">۸</span>

<span>کاربران</span>

</button>

</div>

</div>

<div class="rounded-xl border border-color-gray-200 bg-color-off overflow-hidden">

<div class="flex items-center justify-between px-6 py-4 bg-color-gray-50 border-b border-color-gray-200">

<h2 class="text-base text-color-gray-900">کاربران</h2>

<div class="flex items-center gap-2">

<button class="p-2 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">

<Plus class="w-4 h-4" />

</button>

<button class="p-2 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">

<Plus class="w-4 h-4" />

</button>

</div>

</div>

<div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-3.5 border-b border-color-gray-200">

<div class="flex items-center gap-3">

<div class="flex items-center gap-1.5 text-xs text-color-gray-700">

<Plus class="w-4 h-4 text-color-gray-600" />

<span>فیلتر واحد</span>

</div>

<div class="flex items-center justify-between gap-6 px-4 py-2 rounded-lg border border-color-gray-300 bg-color-off text-xs text-color-gray-800 min-w-[130px] cursor-pointer">

<Plus class="w-4 h-4 text-color-gray-500" />

<span>همه واحدها</span>

</div>

</div>

<button class="text-xs text-color-gray-500 hover:text-color-gray-800">

پاک کردن فیلتر

</button>

</div>

<div class="overflow-x-auto">

<table class="w-full text-right text-xs">

<thead class="border-b border-color-gray-200 text-color-gray-800 bg-color-off">

<tr>

<th class="px-6 py-4 text-right">کاربر</th>

<th class="px-6 py-4 text-right">واحد</th>

<th class="px-6 py-4 text-right">نقش</th>

<th class="px-6 py-4 text-right">آخرین فعالیت</th>

<th class="px-6 py-4 text-center">وضعیت</th>

<th class="px-6 py-4 text-center">عملیات</th>

<th class="px-6 py-4 text-center">جزییات</th>

</tr>

</thead>

<tbody class="divide-y divide-color-gray-200 text-color-gray-800">

<tr>

<td class="px-6 py-4 whitespace-nowrap">صادق بهشتی</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">عملیات</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">مدیر عملیات</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">امروز، ۱۰:۴۵</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<span class="inline-block px-3 py-1 rounded-full border border-color-gray-300 text-xs text-color-gray-700 bg-color-off">فعال</span>

</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<div class="flex items-center justify-center gap-2">

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">ویرایش دسترسی</button>

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">تعلیق</button>

</div>

</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">مشاهده</button>

</td>

</tr>

<tr>

<td class="px-6 py-4 whitespace-nowrap">صفورا سلطانیان</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">محصول</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">مدیر محصول</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">۲ روز پیش</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<span class="inline-block px-3 py-1 rounded-full border border-color-gray-300 text-xs text-color-gray-700 bg-color-off">فعال</span>

</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<div class="flex items-center justify-center gap-2">

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">ویرایش دسترسی</button>

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">تعلیق</button>

</div>

</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">مشاهده</button>

</td>

</tr>

<tr>

<td class="px-6 py-4 whitespace-nowrap">سارا احمدی</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">تامین</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">کارشناس تامین</td>

<td class="px-6 py-4 whitespace-nowrap text-color-gray-600">۱ هفته پیش</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<span class="inline-block px-3 py-1 rounded-full border border-color-gray-300 text-xs text-color-gray-500 bg-color-off">تعلیق شده</span>

</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<div class="flex items-center justify-center gap-2">

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">ویرایش دسترسی</button>

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">فعال‌سازی</button>

</div>

</td>

<td class="px-6 py-4 whitespace-nowrap text-center">

<button class="px-3 py-1.5 rounded-lg border border-color-gray-300 bg-color-off text-color-gray-700">مشاهده</button>

</td>

</tr>

</tbody>

</table>

</div>

<div class="flex items-center justify-between px-6 py-4 bg-color-gray-50 border-t border-color-gray-200">

<span class="text-xs text-color-gray-600">نمایش ۵ از ۱۵۰ مورد</span>

<div class="flex items-center gap-1.5">

<button class="w-8 h-8 rounded-lg border border-color-gray-300 bg-color-off flex items-center justify-center text-color-gray-600">

<Plus class="w-4 h-4" />

</button>

<button class="w-8 h-8 rounded-lg bg-color-main text-color-off flex items-center justify-center text-xs">

۱

</button>

<button class="w-8 h-8 rounded-lg border border-color-gray-300 bg-color-off flex items-center justify-center text-xs text-color-gray-700">

۲

</button>

<button class="w-8 h-8 rounded-lg border border-color-gray-300 bg-color-off flex items-center justify-center text-color-gray-600">

<Plus class="w-4 h-4" />

</button>

</div>

</div>

</div>

</div>

</div>
  );
}