# BACKEND CHANGE REQUEST — غیرفعال‌کردن ویرایش اطلاعات در مغایرت برای همه نقش‌ها

## هدف
در فرانت‌اند مسیر ویرایش اطلاعات مشتری از کارت «بررسی مغایرت اطلاعات» حذف شده است. نیاز است بک‌اند هم ویرایش اطلاعات مشتری/لید در جریان مغایرت را برای **هیچ نقش و کاربری** (از جمله super-admin) نپذیرد تا امکان دورزدن UI وجود نداشته باشد.

## Endpoint و رفتار فعلی
- **Endpoint:** `PUT /admin/leads/{lead}/discrepancy-customer`
- **مستندات:** `docs/flows/13-crm-leads.md` — بخش «Discrepancy review (Marketing team lead)»
- **رفتار فعلی طبق docs:**
  - فقط پس از `POST /admin/leads/{lead}/discrepancy-review` با `confirmed = true` و تا قبل از اولین اصلاح (`information_discrepancy_corrected_at = null`) مجاز است.
  - پس از اولین ذخیره موفق، `information_discrepancy_corrected_at` ست می‌شود و درخواست بعدی `422 discrepancy_already_corrected` می‌گیرد.
  - خروجی `LeadResource` فیلد `can_edit_discrepancy_customer` را برمی‌گرداند.

## تغییرات درخواستی

### ۱. غیرفعال‌سازی کامل endpoint اصلاح
- `PUT /admin/leads/{lead}/discrepancy-customer` برای همه کاربران و همه نقش‌ها (از جمله super-admin و `marketing-team-lead`) غیرفعال شود.
- پاسخ پیشنهادی: `403` با کد خطای مشخص، مثلاً:
  ```json
  {
    "message": "ویرایش اطلاعات در جریان مغایرت غیرفعال است."
  }
  ```
  (کد خطای دقیق مثل `discrepancy_edit_disabled` طبق قرارداد تیم بک‌اند تعیین شود.)
- هیچ تغییری در داده‌های قبلی که اصلاح شده‌اند لازم نیست.

### ۲. فیلدهای `LeadResource`
- مقدار `can_edit_discrepancy_customer` همیشه `false` برگردانده شود.
- سایر فیلدهای مغایرت (`information_discrepancy_status`، `information_discrepancy_reviewed_at/by`، `information_discrepancy_corrected_at`، `has_unresolved_discrepancy`، `can_review_discrepancy`) طبق رفتار فعلی باقی بمانند.

### ۳. ثبت/تأیید مغایرت
- `POST /admin/leads/{lead}/discrepancy-review` با `confirmed: true|false` فعلاً دست‌نخورده باقی بماند؛ فقط پس از تأیید، امکان ویرایش وجود نخواهد داشت.
- اگر تیم محصول تصمیم بگیرد تأیید مغایرت هم دیگر معنا ندارد، این مورد جداگانه باید اعلام شود؛ در این درخواست فقط «ویرایش» غیرفعال می‌شود.

## مستندات نیازمند به‌روزرسانی
- `docs/flows/13-crm-leads.md`:
  - حذف/به‌روزرسانی بخش «correction form» بعد از تأیید مغایرت
  - حذف یا علامت‌گذاری deprecated برای `PUT /admin/leads/{lead}/discrepancy-customer`
  - اصلاح توضیحات `can_edit_discrepancy_customer` و قوانین مربوط به اصلاح در `cold_pool` / `death_pool` / سایر مراحل
- `docs/flows/14-crm-customers.md` — ارجاع به `PUT /admin/leads/{lead}/discrepancy-customer` در خط ۲۴ به‌روزرسانی شود.

## معیارهای پذیرش
1. هیچ کاربری (حتی super-admin) نتواند `PUT /admin/leads/{lead}/discrepancy-customer` را با موفقیت اجرا کند.
2. `LeadResource` همیشه `can_edit_discrepancy_customer = false` داشته باشد.
3. تأیید/رد مغایرت طبق دسترسی فعلی همچنان کار کند.
4. مستندات endpoint و فیلدهای مربوطه با رفتار جدید هم‌خوان شوند.
5. تست‌های بک‌اند مربوط به discrepancy-customer به‌روزرسانی/اضافه شوند تا رد شدن درخواست را تأیید کنند.

## وضعیت فرانت‌اند
- دکمه «ویرایش اطلاعات مشتری» و مودال ویرایش از `features/leads/components/discrepancy-review-card.tsx` حذف شده است.
- فایل `features/leads/components/discrepancy-customer-edit-modal.tsx` دیگر از هیچ‌جا استفاده نمی‌شود.
