# تقویم و ساعت مشترک (DateTimePicker)

## کتابخانه
`react-multi-date-picker` (از قبل در package.json بود) — از Persian/Gregorian، ساعت ۲۴ ساعته، RTL و ... پشتیبانی می‌کند.
فقط یک وابستگی جدید صریح اضافه شد: `react-date-object` (وابستگی خود کتابخانه است، فقط برای import مستقیم اعلام شد).

بعد از جایگزینی فایل‌ها یک بار `npm install` بزنید.

## یک کامپوننت برای همه‌جا
`src/components/shared/date-time-picker.tsx`

```tsx
import { DateTimePicker } from "@/components/shared/date-time-picker";

// فقط تقویم
<DateTimePicker mode="date" value={v} onChange={setV} label="تاریخ" />
// فقط ساعت
<DateTimePicker mode="time" value={v} onChange={setV} />
// تقویم + ساعت
<DateTimePicker mode="datetime" value={v} onChange={setV} />
```

| Prop | توضیح |
|---|---|
| `mode` | `"date"` (پیش‌فرض) / `"time"` / `"datetime"` |
| `value` / `onChange(string)` | همیشه **میلادی و ۲۴ ساعته** با همان فرمت input بومی: `YYYY-MM-DD` ، `HH:mm` ، `YYYY-MM-DDTHH:mm` (رشته خالی = بدون مقدار) |
| `label`, `error`, `placeholder`, `disabled`, `id`, `name`, `onBlur` | مثل FormField |
| `clearable` | دکمه × (پیش‌فرض true) |
| `min` / `max` | محدودهٔ روز قابل انتخاب |

- زبان `fa` → تقویم شمسی + ارقام فارسی + راست‌به‌چپ. زبان `en` → میلادی + ارقام لاتین.
- حالت تیره/روشن خودکار از تم برنامه (متغیرهای CSS و کلاس `.dark`) و پالت‌های رنگی دنبال می‌شود: `src/styles/date-picker.css`
- چون ورودی/خروجی همان فرمت قبلی است، **Backend و API و اعتبارسنجی‌ها بدون تغییر** کار می‌کنند.
- پاپ‌آور با Radix Popover ساخته شده (`src/components/ui/popover.tsx`) تا داخل Sheet/Dialog درست کار کند.

## جاهایی که جایگزین شد
- exams/exam-form-sheet: ۴ فیلد تاریخ‌وساعت (`datetime`) — پایان با حداقل = شروع
- exam-sessions/exam-session-form-sheet: تاریخ آزمون (`date`) + ساعت شروع/پایان (`time`)
- student-registrations/student-registration-form-dialog: تاریخ تولد (`date`)
- users/user-form-dialog: تاریخ انقضا (`date`)
- audit-logs/audit-logs-table: فیلتر از تاریخ/تا تاریخ (`date`)

## فایل‌های تغییرکرده
- `src/components/shared/date-time-picker.tsx` (جدید)
- `src/components/ui/popover.tsx` (جدید)
- `src/styles/date-picker.css` (جدید) + import در `src/app/globals.css`
- `messages/fa.json`, `messages/en.json` (namespace جدید `datePicker`)
- `package.json`, `package-lock.json`
- فایل‌های فرم‌های بالا
