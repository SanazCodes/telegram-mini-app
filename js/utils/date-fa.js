// date-fa.js — تاریخ شمسی با ارقام فارسی
// مرورگر خودش تقویم شمسی را بلد است؛ فقط آن را با Intl صدا می‌زنیم.

const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// خروجی نمونه: «دوشنبه، ۹ آذر ۱۴۰۵»
export function formatTodayFa(date = new Date()) {
  // formatToParts تاریخ را تکه‌تکه می‌دهد (روز هفته، روز، ماه، سال)
  // تا خودمان آن‌ها را با ویرگول فارسی کنار هم بگذاریم.
  const parts = {};
  for (const part of formatter.formatToParts(date)) {
    parts[part.type] = part.value;
  }
  return `${parts.weekday}، ${parts.day} ${parts.month} ${parts.year}`;
}
