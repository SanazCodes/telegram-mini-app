// today.js — قاعده‌های صفحه امروز: کدام یادداشت‌ها دیده شوند، در کدام گروه، و با چه ترتیبی.
// این فایل فقط حساب می‌کند و به صفحه (DOM) کاری ندارد؛ پس آسان آزمایش می‌شود.

import { toIsoDate } from "../utils/date-fa.js";

// آیا یادداشت امروز دیده می‌شود؟
function isShownToday(note, todayIso) {
  if (note.isUrgent && note.dueDate === null) {
    // فوریِ بدون تاریخ: تا تیک‌خوردن می‌ماند، و بعد از تیک تا پایان همان روز
    return !note.isDone || toIsoDate(new Date(note.doneAt)) === todayIso;
  }
  // بقیه (از جمله فوریِ تاریخ‌دار): فقط در روز تعیین‌شده. یادداشت عقب‌افتاده و بدون تاریخ اینجا نیست.
  return note.dueDate === todayIso;
}

// ساعت‌دارها بر اساس ساعت؛ بقیه (و ساعت‌های برابر) بر اساس زمان ساخت
function compareByTime(a, b) {
  if (a.dueTime !== null && b.dueTime !== null && a.dueTime !== b.dueTime) {
    return a.dueTime < b.dueTime ? -1 : 1;
  }
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
}

// جدیدترین اول (برای گروه «هر وقت شد»)
function compareNewestFirst(a, b) {
  return a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0;
}

// ساعت‌دارها اول (بر اساس ساعت)، بعد بدون ساعت‌ها (بر اساس زمان ساخت)
function compareTimedFirst(a, b) {
  if ((a.dueTime === null) !== (b.dueTime === null))
    return a.dueTime === null ? 1 : -1;
  return compareByTime(a, b);
}

// خروجی: { urgent, timed, anytime, progress: { done, total } }
export function getTodayView(notes, now = new Date()) {
  const todayIso = toIsoDate(now);
  const shown = notes.filter((note) => isShownToday(note, todayIso));

  return {
    urgent: shown.filter((note) => note.isUrgent).sort(compareTimedFirst),
    timed: shown
      .filter((note) => !note.isUrgent && note.dueTime !== null)
      .sort(compareByTime),
    anytime: shown
      .filter((note) => !note.isUrgent && note.dueTime === null)
      .sort(compareNewestFirst),
    // شمارنده: همه یادداشت‌های امروز، شامل تیک‌خورده‌ها
    progress: {
      done: shown.filter((note) => note.isDone).length,
      total: shown.length,
    },
  };
}
