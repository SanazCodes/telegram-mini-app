// date-fa.js — تاریخ شمسی، ارقام فارسی و کمک‌های تاریخ میلادی
// تقویم شمسی را خود مرورگر (Intl) بلد است؛ ما فقط از آن می‌پرسیم.

export const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

// ستون‌های تقویم؛ هفته از شنبه شروع می‌شود
export const WEEKDAY_LETTERS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

// قالب برای سربرگ: «دوشنبه، ۹ آذر ۱۴۰۵»
const headerFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// قالب برای محاسبه: سال و ماه و روز شمسی با ارقام لاتین (تا بتوانیم با آن‌ها حساب کنیم)
const numericFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

// ارقام فارسی؛ useGrouping: false یعنی «۱۴۰۵» و نه «۱٬۴۰۵»
const faNumberFormatter = new Intl.NumberFormat("fa-IR", {
  useGrouping: false,
});

export function formatFaNumber(number) {
  return faNumberFormatter.format(number);
}

// خروجی نمونه: «دوشنبه، ۹ آذر ۱۴۰۵»
export function formatTodayFa(date = new Date()) {
  // formatToParts تاریخ را تکه‌تکه می‌دهد (روز هفته، روز، ماه، سال)
  // تا خودمان آن‌ها را با ویرگول فارسی کنار هم بگذاریم.
  const parts = {};
  for (const part of headerFormatter.formatToParts(date)) {
    parts[part.type] = part.value;
  }
  return `${parts.weekday}، ${parts.day} ${parts.month} ${parts.year}`;
}

// ---------- تاریخ میلادی ----------

export function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

// «۲۰۲۶-۱۲-۰۱» به‌صورت متن (روز محلی کاربر). این قالب را برای ذخیره تاریخ انجام استفاده می‌کنیم.
export function toIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// برعکس تابع بالا. ساعت را ۱۲ ظهر می‌گذاریم تا تغییر ساعت تابستانی روز را جابه‌جا نکند.
export function fromIsoDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

// ---------- تبدیل میلادی و شمسی ----------

// از تاریخ میلادی به {year, month, day} شمسی
export function toJalali(date) {
  const result = {};
  for (const part of numericFormatter.formatToParts(date)) {
    if (part.type === "year" || part.type === "month" || part.type === "day") {
      result[part.type] = Number(part.value);
    }
  }
  return result;
}

// از تاریخ شمسی به تاریخ میلادی؛ اگر چنین روزی وجود نداشته باشد null
// روش: یک حدس نزدیک می‌زنیم و آن‌قدر روز به روز جلو یا عقب می‌رویم تا به هدف برسیم.
export function fromJalali(year, month, day) {
  const target = year * 10000 + month * 100 + day;
  const dayOfYear =
    (month <= 6 ? (month - 1) * 31 : 186 + (month - 7) * 30) + (day - 1);

  // اول فروردین هر سال شمسی حدود ۲۱ مارس است
  let guess = new Date(year + 621, 2, 21 + dayOfYear, 12);

  for (let attempt = 0; attempt < 15; attempt++) {
    const found = toJalali(guess);
    const key = found.year * 10000 + found.month * 100 + found.day;
    if (key === target) return guess;
    guess = addDays(guess, key < target ? 1 : -1);
  }
  return null; // مثلاً ۳۱ مهر، یا ۳۰ اسفند در سالی که کبیسه نیست
}

export function jalaliMonthLength(year, month) {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  return fromJalali(year, 12, 30) ? 30 : 29; // اسفند در سال کبیسه ۳۰ روز است
}

// شماره ستون روز اول ماه در تقویم: ۰ = شنبه، ۱ = یکشنبه، ... ۶ = جمعه
export function firstWeekdayIndex(year, month) {
  return (fromJalali(year, month, 1).getDay() + 1) % 7;
}

// خروجی نمونه: «۲۸ آبان»
export function formatJalaliShort(date) {
  const { month, day } = toJalali(date);
  return `${formatFaNumber(day)} ${PERSIAN_MONTHS[month - 1]}`;
}

// ساعت «۱۴:۰۰» با ارقام فارسی و همیشه ۲۴ ساعته؛ ورودی مثل "14:00"
const faTwoDigitsFormatter = new Intl.NumberFormat("fa-IR", {
  minimumIntegerDigits: 2,
  useGrouping: false,
});

export function formatFaTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return `${faTwoDigitsFormatter.format(hours)}:${faTwoDigitsFormatter.format(minutes)}`;
}
