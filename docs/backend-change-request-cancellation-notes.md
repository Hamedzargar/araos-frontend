# BACKEND CHANGE REQUEST — ثبت توضیحات اجباری هنگام لغو

## هدف
در فرانت‌اند، هنگام لغو در چند مسیر مختلف باید کاربر «توضیحات» را الزامی وارد کند. چهار endpoint زیر در حال حاضر هیچ فیلدی برای دریافت توضیحات ندارند. نیاز است قرارداد این endpointها و مستندات مربوطه به‌روزرسانی شود تا فرانت‌اند بتواند توضیحات را ارسال و در صورت نیاز نمایش دهد.

> در حال حاضر توضیحات در ۶ نقطه دیگر (لغو لید و لغو/رد درخواست لغو پیش‌فاکتور) پشتیبانی می‌شود و تغییری لازم ندارد. این درخواست فقط برای ۴ endpoint زیر است.

## قواعد کلی پیشنهادی
- نام فیلد پیشنهادی در همه موارد: `cancellation_notes`
- نوع: `string | null`
- در API **اختیاری** باشد تا سازگاری با کلاینت‌های فعلی حفظ شود؛ اما اگر ارسال شد، مقدار خالی/فقط فاصله مجاز نباشد.
- فرانت‌اند پر کردن آن را در UI اجباری می‌کند.
- مقدار trim شود و در پاسخ/جزئیات مربوطه برگردد تا در آینده قابل نمایش باشد.
- مجوز جدیدی لازم نیست؛ همان permissionهای فعلی هر endpoint معتبر بمانند.
- در صورت نیاز به ذخیره‌سازی، migration مربوطه مربوط به تیم بک‌اند است.

---

## ۱. لغو استعلام قیمت خرید

- **Endpoint:** `POST /admin/inquiries/{inquiry}/cancel`
- **مستندات فعلی:** `docs/flows/12-inquiries.md` — بخش «9. Cancel»
- **وضعیت فعلی:** بدون payload؛ پاسخ `200` با `{ "data": { "id": 1, "status": "cancelled" } }`
- **درخواست تغییر:**
  - پذیرش payload اختیاری:
    ```json
    {
      "cancellation_notes": "توضیح دلیل لغو"
    }
    ```
  - ذخیره `cancellation_notes` روی استعلام و برگرداندن آن در پاسخ جزئیات استعلام (مثلاً در `InquiryResource` یا پاسخ detail).
- **مصرف فرانت‌اند:** صفحه جزئیات استعلام، دکمه «لغو قیمت‌گذاری خرید» (`features/inquiries/components/inquiry-detail.tsx`)

---

## ۲. لغو درخواست ورود اطلاعات

- **Endpoint:** `POST /admin/data-entry-requests/{request}/cancel`
- **مستندات فعلی:** `docs/flows/13-crm-leads.md` — جدول endpointهای Data Entry Requests
- **وضعیت فعلی:** بدون payload؛ پاسخ `200` با `{ "data": { "data_entry_request": DataEntryRequestResource } }`
- **درخواست تغییر:**
  - پذیرش payload اختیاری:
    ```json
    {
      "cancellation_notes": "توضیح دلیل لغو"
    }
    ```
  - افزودن `cancellation_notes` به `DataEntryRequestResource`.
- **مصرف فرانت‌اند:** صفحه «درخواست‌های ورود اطلاعات»، منوی سه‌نقطه → «لغو» (`features/leads/components/data-entry-requests-page.tsx`)

---

## ۳. لغو سفارش تامین

- **Endpoint:** `POST /admin/supply-orders/{order}/cancel`
- **مستندات فعلی:** `docs/flows/21-supply-orders.md` — بخش «Admin cancels a flagged order»
- **وضعیت فعلی:** بدون payload؛ فقط سفارش‌های دارای `can_be_cancelled = true` مجازند؛ بعد از رسید انبار `422` برمی‌گردد.
- **درخواست تغییر:**
  - پذیرش payload اختیاری:
    ```json
    {
      "cancellation_notes": "توضیح دلیل لغو"
    }
    ```
  - ذخیره روی سفارش و برگرداندن `cancellation_notes` در `SupplyOrder` resource/detail.
- **مصرف فرانت‌اند:** صفحه جزئیات سفارش تامین، دکمه «لغو سفارش تامین» (`features/supply-orders/components/supply-order-detail-page.tsx`)

---

## ۴. تایید درخواست لغو سفارش توسط مالی

- **Endpoint:** `POST /admin/finance/pre-invoices/cancellation-requests/{request}/approve`
- **مستندات فعلی:** `docs/flows/27-invoice-cancellation.md` — بخش «Approve»
- **وضعیت فعلی:** payload فقط شامل `cancellation_penalty` (عدد اجباری `>= 0`) است.
- **درخواست تغییر:**
  - افزودن فیلد اختیاری کنار `cancellation_penalty`:
    ```json
    {
      "cancellation_penalty": 300000,
      "cancellation_notes": "توضیح نحوه تایید/لغو"
    }
    ```
  - ذخیره توضیحات روی درخواست لغو و برگرداندن آن در `CancellationRequestDetail` / `CancellationRequest`.
  - توجه: `rejection_notes` موجود مربوط به رد درخواست توسط مالی است؛ این فیلد جدید برای توضیحات تایید/لغو است.
- **مصرف فرانت‌اند:** صفحه «درخواست‌های لغو» مالی، دکمه «تایید لغو» → Drawer «تایید لغو سفارش» (`features/finance/components/finance-cancellation-requests-page.tsx`)

---

## به‌روزرسانی مستندات لازم
- `docs/flows/12-inquiries.md` — افزودن payload و فیلد پاسخ cancel
- `docs/flows/13-crm-leads.md` — افزودن payload cancel و فیلد `DataEntryRequestResource`
- `docs/flows/21-supply-orders.md` — افزودن payload و فیلد پاسخ cancel
- `docs/flows/27-invoice-cancellation.md` — افزودن فیلد به payload approve و پاسخ/جزئیات
- در صورت نیاز `docs/pre-invoice.md` (ارجاع به approve cancellation) هم هماهنگ شود.

## معیارهای پذیرش
1. هر چهار endpoint در صورت ارسال `cancellation_notes` آن را ذخیره و در پاسخ برگردانند.
2. درخواست‌های بدون این فیلد همچنان با موفقیت انجام شوند (backward compatibility).
3. `cancellation_notes` خالی/فقط فاصله در صورت ارسال پذیرفته نشود (یا در فرانت اجباری است و بک‌اند هم validation سازگار داشته باشد).
4. مستندات چهار endpoint به‌روزرسانی شده و نام فیلد دقیق مشخص باشد.
5. مجوزها تغییری نکنند.

## اثر روی فرانت‌اند
پس از به‌روزرسانی قرارداد، فرانت‌اند در این چهار نقطه فیلد اجباری «توضیحات *» را اضافه می‌کند و مقدار را با نام توافق‌شده (`cancellation_notes`) ارسال می‌کند.
