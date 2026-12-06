// notes.js — داده آزمایشی و «انبار» یادداشت‌ها (فعلاً فقط در حافظه؛ با بستن صفحه از بین می‌رود)
// بعداً این فایل به سرور وصل می‌شود و بقیه برنامه تغییر نمی‌کند، چون فقط از توابع این فایل استفاده می‌کند.

import { addDays, toIsoDate } from "../utils/date-fa.js";

// فقط برای دیدن حالت‌های صفحه امروز در زمان ساخت:
// "mock": چند یادداشت آزمایشی | "empty": انبار خالی | "loading": بارگذاری که تمام نمی‌شود | "error": بارگذاری ناموفق
const SEED_MODE = "mock";

export const CURRENT_USER_ID = "me";

let notes = SEED_MODE === "empty" ? [] : createMockNotes();

// ---------- داده آزمایشی ----------
// تاریخ‌ها نسبت به «امروز» ساخته می‌شوند تا صفحه امروز همیشه پر باشد.
function createMockNotes() {
  const now = new Date();
  const today = toIsoDate(now);
  const yesterday = toIsoDate(addDays(now, -1));
  const tomorrow = toIsoDate(addDays(now, 1));
  const lastWeek = toIsoDate(addDays(now, -7));

  let counter = 0;
  // createdAt هر یادداشت یک دقیقه بعد از قبلی است تا ترتیب ساخت مشخص باشد
  const make = (fields) => {
    counter += 1;
    return {
      id: `mock-${counter}`,
      ownerId: CURRENT_USER_ID,
      createdById: CURRENT_USER_ID,
      title: "",
      description: "",
      categoryId: null,
      isUrgent: false,
      dueDate: null,
      dueTime: null,
      isDone: false,
      doneAt: null,
      assigneeId: null,
      checklist: [],
      createdAt: new Date(
        now.getTime() - (100 - counter) * 60000,
      ).toISOString(),
      ...fields,
    };
  };

  const byFriend = { createdById: "sara" }; // ساخته‌شده توسط فرد دعوت‌شده
  const doneNow = { isDone: true, doneAt: now.toISOString() };

  return [
    // فوری
    make({
      title: "تحویل گزارش",
      isUrgent: true,
      dueDate: today,
      dueTime: "14:00",
    }),
    make({
      title: "خرید هدیه برای تولد خواهرم",
      isUrgent: true,
      dueDate: today,
      dueTime: "14:00",
    }),
    make({
      title: "آماده‌سازی گزارش جلسه",
      isUrgent: true,
      dueDate: today,
      dueTime: "15:00",
      ...byFriend,
    }),
    // طبق ساعت
    make({
      title: "تماس با دوست",
      dueDate: today,
      dueTime: "13:00",
      ...doneNow,
    }),
    make({
      title: "مطالعه کتاب",
      dueDate: today,
      dueTime: "20:30",
      ...doneNow,
    }),
    make({
      title: "ارسال مدارک موردنیاز",
      dueDate: today,
      dueTime: "21:00",
      ...byFriend,
    }),
    make({
      title: "هماهنگی جلسه با تیم",
      dueDate: today,
      dueTime: "22:00",
      ...byFriend,
    }),
    // هر وقت شد
    make({ title: "خرید وسایل موردنیاز", dueDate: today }),
    make({ title: "مرور ایمیل‌ها", dueDate: today }),
    make({ title: "برنامه‌ریزی هفته آینده", dueDate: today }),
    make({ title: "مرتب کردن فایل‌ها", dueDate: today }),
    make({ title: "بررسی فایل‌های ارسالی", dueDate: today, ...byFriend }),
    make({ title: "بررسی تغییرات پروژه", dueDate: today, ...byFriend }),
    // یادداشت‌هایی که امروز نباید دیده شوند (برای آزمایش قاعده‌ها)
    make({ title: "پرداخت قبض برق", dueDate: yesterday }), // عقب‌افتاده
    make({ title: "بررسی قرارداد", dueDate: tomorrow }), // فردا
    make({
      title: "تحویل پروژه قدیمی",
      dueDate: lastWeek,
      isDone: true,
      doneAt: addDays(now, -7).toISOString(),
    }),
  ];
}

// ---------- خواندن و تغییر ----------

export function getNotes() {
  return [...notes];
}

// خواندن همه یادداشت‌ها به‌صورت «وعده» (Promise)؛ وقتی سرور بیاید، خواندن زمان می‌برد و ممکن است خطا بدهد.
// صفحه‌ها از همین ساخته می‌شوند تا حالت بارگذاری و خطا از اول جا داشته باشند.
export async function loadNotes() {
  if (SEED_MODE === "loading") await new Promise(() => {}); // هرگز تمام نمی‌شود
  if (SEED_MODE === "error") throw new Error("load failed");
  return getNotes();
}

// تیک می‌زند یا برمی‌دارد و یادداشت به‌روز را برمی‌گرداند
export function toggleNoteDone(id) {
  const note = notes.find((item) => item.id === id);
  if (!note) return null;

  note.isDone = !note.isDone;
  note.doneAt = note.isDone ? new Date().toISOString() : null; // زمان تیک‌خوردن (برای قاعده فوری‌ها)
  // طبق مشخصات: تیک یادداشت ⇒ همه آیتم‌ها تیک می‌خورند، و برداشتن تیک ⇒ همه برداشته می‌شوند
  for (const item of note.checklist) item.isDone = note.isDone;
  return note;
}
