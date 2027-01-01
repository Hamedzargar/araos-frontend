# درخواست تغییر بک‌اند: شمارش و فیلتر لیدهای «در انتظار تخصیص کارشناس»

## خلاصه

در صفحهٔ `/dashboard/marketing/leads` (کنترل مرکزی لیدها) یک کارت آماری/فیلتر جدید با عنوان **«در انتظار تخصیص کارشناس»** اضافه شده است. برای کارکرد کامل این فیلتر، بک‌اند باید:

1. در پاسخ `GET /admin/leads/stats` تعداد لیدهای در انتظار تخصیص کارشناس را برگرداند.
2. در `GET /admin/leads` امکان فیلتر لیست بر اساس همین وضعیت را فراهم کند.

در فرانت‌اند فرض شده است فیلد پاسخ `pending_assignment` و پارامتر query با نام `pending_assignment` باشد؛ در صورت انتخاب نام دیگر توسط تیم بک‌اند، لطفاً اعلام شود تا فرانت‌اند هم‌راستا شود.

---

## ۱. تغییرات درخواستی بک‌اند

### ۱-۱. `GET /admin/leads/stats`
- به پاسخ فعلی (شمارش هر `LeadStage` + `total` + `discrepancy`) فیلد عددی زیر اضافه شود:
  ```json
  "pending_assignment": 3
  ```
- مقدار باید تعداد لیدهای دارای `is_pending_assignment = true` در scope فعلی باشد (همان `LeadAccess::scopeLeadsForView` و همان permissionهای فعلی stats).
- تعریف pending assignment طبق مستندات موجود: لید در `funnel_1_1` با `admin_id = null` و دارای active `lead_assignments` با `role = team_lead`.

### ۱-۲. `GET /admin/leads`
- پارامتر query جدید:
  ```text
  pending_assignment=1
  ```
  (یا `true`؛ boolean) که لیست را فقط به لیدهای دارای `is_pending_assignment = true` محدود کند.
- این فیلتر باید:
  - با `search`، `sort_by`، `sort_dir`، `page`، `per_page` و سایر فیلترها (از جمله `stage` و `discrepancy`) قابل ترکیب باشد.
  - همان scope و permissionهای فعلی لیست لیدها را رعایت کند.
  - با `is_pending_assignment` در `LeadResource` دقیقاً هم‌معنی باشد (یک منبع حقیقت مشترک).

---

## ۲. مستندات `araos-api/docs` که باید به‌روزرسانی شوند

1. **`docs/dashboard.md`**
   - بخش Data endpoint notes (حدود خطوط 367–370):
     - به توضیح `GET /admin/leads/stats` فیلد `pending_assignment` اضافه شود.
   - در صورت وجود جدول/توضیح query paramهای `GET /admin/leads`، پارامتر `pending_assignment` اضافه شود.
2. **`docs/flows/13-crm-leads.md`**
   - بخش لیست لیدها / query parameterها: افزودن `pending_assignment` به فیلترهای `GET /admin/leads`.
   - بخش `LeadResource` / stats: اشاره به شمارندهٔ `pending_assignment` در `GET /admin/leads/stats`.
   - هر بخشی که تعریف pending assignment را توضیح می‌دهد (حدود خطوط 129–140 و 936) در صورت نیاز به شمارش/فیلتر ارجاع داده شود.
3. **`docs/roles-permissions.md`**
   - در صورت لزوم در بخش scope/permissionهای `GET /admin/leads` و `GET /admin/leads/stats` اشاره شود که فیلتر `pending_assignment` نیز از همان scope تبعیت می‌کند.

---

## ۳. تغییرات انجام‌شده در فرانت‌اند

- `features/leads/types/index.ts`
  - `LeadStats.pending_assignment?: number`
  - `LeadQueryParams.pending_assignment?: boolean`
- `features/leads/components/lead-section.tsx`
  - افزودن state `pendingAssignmentFilter`
  - ارسال `pending_assignment: pendingAssignmentFilter || undefined` به `useLeads`
  - افزودن کارت `StatCard` با عنوان «در انتظار تخصیص کارشناس» و مقدار `stats?.pending_assignment ?? 0`
  - کلیک روی کارت فیلتر را toggle می‌کند و فیلترهای stage و discrepancy را پاک می‌کند
  - فیلترهای دیگر (stage/discrepancy) و «پاک کردن فیلتر» و کارت «همه» این فیلتر را نیز ریست می‌کنند
  - کارت فعال با `ring` مشخص می‌شود و دکمهٔ «پاک کردن فیلتر» در حالت فعال بودن این فیلتر هم نمایش داده می‌شود

---

## ۴. معیارهای پذیرش

- [ ] `GET /admin/leads/stats` فیلد `pending_assignment` را با تعداد صحیح و در scope مجاز برگرداند.
- [ ] `GET /admin/leads?pending_assignment=1` فقط لیدهای pending assignment را برگرداند و با pagination/sort/search/سایر فیلترها درست کار کند.
- [ ] مقدار فیلتر با `LeadResource.is_pending_assignment` برای همهٔ لیدها هم‌خوان باشد.
- [ ] مستندات `docs/` به‌روزرسانی شده و نمونه/توضیح فیلد و پارامتر جدید را داشته باشند.
- [ ] تست‌های feature برای stats و list (شامل scope و ترکیب با فیلترهای دیگر) اضافه/به‌روزرسانی شوند.
