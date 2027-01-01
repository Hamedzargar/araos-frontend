# درخواست تغییر بک‌اند: حذف کامل «اصلاح لید سرد» (Correct Cold Lead)

## خلاصه

در فرانت‌اند (`araos-dashboard`) گزینهٔ «اصلاح لید» از مودال «تعیین تکلیف لید سرد» به‌طور کامل حذف شده است. لطفاً قابلیت متناظر در بک‌اند (`araos-api`) را نیز به‌طور کامل حذف کنید تا endpoint و کد مرده‌ای باقی نماند.

این حذف شامل هر دو حالت است:

- اصلاح لید سرد مارکتینگ (`correct-cold-lead`)
- اصلاح لید سرد CRM (`correct-crm-cold-lead`)

> نکته: این درخواست فقط حذف قابلیت «اصلاح لید سرد» است. اکشن‌های ارجاع لید سرد، ارسال به استخر خاموش، اصلاح مغایرت درجا (`discrepancy-customer`) و زنجیرهٔ `previous-lead(s)` برای داده‌های قبلی باید حفظ شوند (جزئیات در بخش «آنچه باید حفظ شود»).

---

## ۱. Endpointهایی که باید حذف شوند

### ۱-۱. اصلاح لید سرد مارکتینگ
- **متد و مسیر:** `POST /admin/leads/{lead}/correct-cold-lead`
- **دسترسی فعلی:** `marketing.leads.pools.manage` (یا `marketing.leads.manage` طبق مستندات)
- **رفتار فعلی:** ساخت مشتری/رابط/لید جدید در `lead` / `first_pool` با `previous_lead_id` لید قبلی، انتقال لید قبلی به `death_pool` به‌صورت دائمی، ثبت note روی هر دو لید، و برگرداندن `LeadResource` لید جدید.
- **ورودی:** `trade_name`، `organizational_unit`، `full_name`، `lead_type`، `interaction_type`، `input_source_id`، `notes` (الزامی) + فیلدهای شرطی معرف/سایر کانال + فیلدهای اختیاری Funnel 1-1/2-1 و تماس.

### ۱-۲. اصلاح لید سرد CRM
- **متد و مسیر:** `POST /admin/leads/{lead}/correct-crm-cold-lead`
- **دسترسی فعلی:** `crm.leads.pools.manage`
- **رفتار فعلی:** ساخت لید جدید برای همان مشتری/رابط در `lead` / `first_pool` با `previous_lead_id` لید قبلی، `customer_locked = true`، به‌روزرسانی bindingهای کارشناس فروش/CRM، انتقال لید قبلی به `death_pool` دائمی با `cold_pool_source = crm`، ثبت note و برگرداندن `LeadResource` لید جدید.
- **ورودی:** فیلدهای اختیاری `order_size`، `purchase_intent`، `request_category_id`، `request_title` + فیلدهای الزامی `crm_specialist_id`، `negotiator_id`، `notes`.

پس از حذف routeها، فراخوانی این مسیرها باید `404` برگرداند و هیچ route/alias جایگزینی برای آن‌ها نماند.

---

## ۲. کدهایی که باید در بک‌اند حذف یا پاک‌سازی شوند

لطفاً با جستجوی موارد زیر در `araos-api` تمام ارجاعات را بررسی کنید:

```bash
grep -rn "correct-cold-lead\|correct-crm-cold-lead\|CorrectColdLead\|CorrectCrmColdLead\|correctColdLead\|correctCrmColdLead" app routes tests config database
```

موارد مورد انتظار برای حذف:

1. **Routeها**
   - تعریف هر دو route در فایل‌های `routes/` (احتمالاً `routes/admin.php` یا `routes/api.php`).
2. **Controller / Action / Request**
   - متدهای کنترلر یا کلاس‌های Action مربوط به `correct-cold-lead` و `correct-crm-cold-lead`.
   - FormRequestها یا validationهای اختصاصی این دو endpoint (شامل قوانین conditional برای `referrer_*`، `other_channel_name`، `phones`، `crm_specialist_id`، `negotiator_id` و ...).
   - هرگونه Service/Helper/Concern که فقط برای این دو flow استفاده می‌شود (مثلاً منطق ساخت هم‌زمان customer/contact/lead جدید، انتقال دائمی لید قدیمی به `death_pool`، یا `customer_locked` مخصوص این flow).
3. **Permissionها و Policyها**
   - هر شرط دسترسی یا branchی که فقط برای این دو endpoint نوشته شده است.
   - **توجه:** خود permissionهای `marketing.leads.pools.manage` و `crm.leads.pools.manage` را حذف نکنید؛ این permissionها برای `assign-marketing-specialist`، `assign-crm-specialist`، `return-to-pool` و مدیریت استخر خاموش/سرد همچنان لازم‌اند.
   - اگر permission یا ability جداگانه‌ای صرفاً با نام `correct-cold-lead` یا `correct-crm-cold-lead` وجود دارد (در seeders/policies/config)، آن را حذف کنید.
4. **LeadResource / Serializerها**
   - اگر فیلد یا flag اختصاصی مانند `can_correct_cold_lead` یا مشابه آن در `LeadResource` وجود دارد، حذف شود.
   - فیلدهای عمومی `previous_lead_id`، `previous_lead`، `is_crm_origin` و `can_return_to_cold` را حذف نکنید (بخش بعدی).
5. **Notificationها / Eventها / Listenerها**
   - هر notification یا event که فقط توسط این دو flow ارسال/trigger می‌شود حذف شود (اگر وجود دارد).
6. **تست‌ها**
   - feature testهای مربوط به `correct-cold-lead` و `correct-crm-cold-lead` (موفقیت، validation، permissionها، 422 برای لید CRM/غیرمارکتینگ/دارای مغایرت حل‌نشده، انتقال به استخر خاموش، noteها و `previous_lead_id`) حذف یا به‌روزرسانی شوند.
   - تست‌هایی که انتظار وجود این routeها را دارند باید حذف شوند (مثلاً تست‌های route list یا permission matrix در صورت وجود).
   - تست‌های مربوط به `assign-*`، `death-pool` و `discrepancy-customer` باید همچنان سبز بمانند.

---

## ۳. آنچه باید حفظ شود

1. **اکشن‌های تعیین تکلیف لید سرد** (فرانت‌اند هنوز از آن‌ها استفاده می‌کند):
   - `POST /admin/leads/{lead}/assign-sales-specialist`
   - `POST /admin/leads/{lead}/assign-marketing-specialist`
   - `POST /admin/leads/{lead}/assign-crm-specialist`
   - `POST /admin/leads/{lead}/send-to-death-pool`
2. **اصلاح مغایرت درجا:**
   - `PUT /admin/leads/{lead}/discrepancy-customer`
   - قواعد مربوط به `information_discrepancy` و وضعیت `confirmed`/`unresolved` بدون تغییر بمانند.
3. **زنجیرهٔ لیدهای قبلی:**
   - `GET /admin/leads/{lead}/previous-lead`
   - `GET /admin/leads/{lead}/previous-leads`
   - فیلدهای `previous_lead_id` / `previous_lead` و داده‌های تاریخی موجود.
   - دلیل: لیدهای قبلی که در گذشته با این قابلیت ساخته شده‌اند باید همچنان قابل مشاهده باشند. نیازی به migration یا حذف ستون نیست مگر تصمیم جداگانه‌ای برای پاک‌سازی داده‌های تاریخی گرفته شود.
4. **داده‌های موجود در استخر خاموش:**
   - لیدهایی که قبلاً با این endpointها به `death_pool` منتقل شده‌اند باید طبق روال فعلی قابل مشاهده/مدیریت باشند؛ این تغییر نباید داده‌ای را حذف یا migrate کند.
5. **پاک‌سازی درگاه/ساختار دیتابیس:**
   - برای حذف این قابلیت نیازی به تغییر schema یا migration نیست. اگر واقعاً ستون یا جدول اختصاصی صرفاً برای این flow وجود دارد، قبل از حذف آن با تیم هماهنگ شود.

---

## ۴. مستنداتی که باید به‌روزرسانی شوند (`araos-api/docs`)

موارد زیر را حذف یا اصلاح کنید:

1. **`docs/flows/13-crm-leads.md`**
   - خط 179: حذف `correct-cold-lead` از لیست pool actionها.
   - خط 200: حذف `correct-crm-cold-lead` از لیست عملیات `crm.leads.pools.manage`.
   - خطوط 249–272: حذف کامل توصیف دو endpoint و body/رفتار آن‌ها.
   - خطوط 573–574: به‌روزرسانی جملهٔ «Discrepancy leads are not corrected through ...» یا حذف اشاره به این endpointها.
   - خطوط 1716–1717 و 1730: حذف اشاره به `correct-cold-lead` / `correct-crm-cold-lead` از بخش «Current code gaps / Fixed».
   - هر جای دیگر که «اصلاح لید» یا رفتار «ساخت لید جدید در صف ارزیابی و انتقال لید قبلی به استخر خاموش» را توضیح می‌دهد.
2. **`docs/flows/14-crm-customers.md`**
   - خطوط 23–26: حذف توضیح cold-lead correction با هر دو endpoint.
3. **`docs/roles-permissions.md`**
   - خط 75: حذف `correct-cold-lead` از لیست عملیات `marketing.leads.pools.manage`.
   - خط 371: حذف `correct-crm-cold-lead` از لیست عملیات `crm.leads.pools.manage`.
4. **سایر مستندات**
   - جستجوی کل `docs/` برای `correct-cold-lead`، `correct-crm-cold-lead` و «اصلاح لید سرد / اصلاح لید» و حذف/به‌روزرسانی موارد باقی‌مانده (از جمله `docs/actions-analysis.md` در صورت وجود).

---

## ۵. معیارهای پذیرش

- [ ] هیچ routeای با مسیر `correct-cold-lead` یا `correct-crm-cold-lead` وجود ندارد و درخواست به آن‌ها `404` برمی‌گرداند.
- [ ] هیچ فایل/متد/کلاس Action/Request/Service/Policy مربوط به این دو flow باقی نمانده است (خروجی grep تمیز است).
- [ ] Permissionهای pool و اکشن‌های ارجاع/استخر خاموش بدون تغییر کار می‌کنند.
- [ ] `discrepancy-customer` و `previous-lead(s)` همچنان کار می‌کنند.
- [ ] تست‌های حذف‌شده/به‌روزرسانی‌شده‌اند و تست‌های باقی‌مانده سبز هستند.
- [ ] مستندات `docs/` هیچ ارجاعی به این دو endpoint ندارند.
- [ ] هیچ migration یا تغییر schema غیرضروری انجام نشده است.

---

## ۶. وضعیت فرانت‌اند (اطلاع برای تیم بک‌اند)

تغییرات فرانت‌اند قبلاً انجام شده و دیگر هیچ درخواستی به این دو endpoint ارسال نمی‌شود:

- `features/leads/components/cold-lead-action-modal.tsx`: حذف هر دو گزینه/فرم «اصلاح لید» و ساده‌سازی مودال به ارجاع به کارشناس یا ارسال به استخر خاموش.
- `features/leads/hooks/use-leads.ts`: حذف mutationهای `correctColdLead` و `correctCrmColdLead`.
- `features/leads/services/lead.service.ts`: حذف متدهای `correctColdLead` و `correctCrmColdLead`.
