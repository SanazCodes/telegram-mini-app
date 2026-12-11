// reminder.js — قاعده‌های یادآور. فقط حساب می‌کند و به صفحه (DOM) کاری ندارد؛ پس آسان آزمایش می‌شود.

// "2026-12-01" و "14:00" را به یک زمان واقعی (به وقت دستگاه کاربر) تبدیل می‌کند
function toDateTime(dateIso, time) {
  const [year, month, day] = dateIso.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

// نتیجه یکی از این‌هاست:
//   "ok"        یادآور خاموش است یا درست است
//   "missing"   یادآور روشن است ولی تاریخ یا ساعتش خالی است (هر دو لازم‌اند)
//   "past"      زمان یادآور گذشته است (مجاز نیست)
//   "after-due" یادآور بعد از موعد انجام است (با هشدار و تأیید قابل ثبت است)
export function checkReminder(values, now = new Date()) {
  if (!values.reminderEnabled) return "ok";
  if (values.reminderDate === null || values.reminderTime === null)
    return "missing";

  const reminderAt = toDateTime(values.reminderDate, values.reminderTime);
  if (reminderAt <= now) return "past";

  if (values.dueDate !== null) {
    // اگر برای موعد ساعتی تعیین نشده، موعد را پایان همان روز حساب می‌کنیم
    const dueAt = toDateTime(values.dueDate, values.dueTime ?? "23:59");
    if (reminderAt > dueAt) return "after-due";
  }
  return "ok";
}
