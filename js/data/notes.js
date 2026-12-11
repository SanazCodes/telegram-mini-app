// notes.js — «انبار» یادداشت‌ها: داده آزمایشی، خواندن و نوشتن در localStorage دستگاه.
// بقیه برنامه فقط از توابع این فایل استفاده می‌کند؛ وقتی سرور (FastAPI) آمد، فقط همین فایل عوض می‌شود.
//
// امنیت: هر چیزی که از localStorage خوانده می‌شود «غیرقابل‌اعتماد» است (کسی یا صفحه دیگری روی همین
// آدرس می‌تواند آن را عوض کرده باشد). برای همین هر یادداشت هنگام خواندن و نوشتن از «صافی» می‌گذرد
// (sanitizeNote): فقط فیلدهای شناخته‌شده با نوع درست می‌مانند. متن یادداشت هم هرگز لاگ نمی‌شود.

import { addDays, toIsoDate } from "../utils/date-fa.js";
import { checkReminder } from "../logic/reminder.js";

// فقط برای دیدن حالت‌ها در زمان ساخت:
// "mock": یادداشت‌های آزمایشی بار اول ساخته می‌شوند و بعد یادداشت‌های ذخیره‌شده می‌مانند
// "reset": یک‌بار داده ذخیره‌شده را پاک و دوباره آزمایشی می‌سازد (بعد از آن به "mock" برگردان)
// "empty": انبار خالی و بدون ذخیره (فقط برای دیدن حالت خالی)
// "loading": بارگذاری که تمام نمی‌شود | "error": بارگذاری ناموفق | "save-error": ذخیره ناموفق
const SEED_MODE = "mock";

export const CURRENT_USER_ID = "me";

// کلید یکتا: اگر چند برنامه روی همین آدرس باشند (مثل github.io)، با هم قاطی نشوند. «v1» نسخه قالب داده است.
const STORAGE_KEY = "rouzeman:v1:notes";

// سقف طول متن‌ها؛ در فیلدها هم با maxlength اعمال می‌شود
export const NOTE_LIMITS = {
  title: 200,
  description: 5000,
  itemTitle: 200,
  itemDescription: 200,
};

// ---------- صافی داده (برای خواندن و نوشتن) ----------

const ID_PATTERN = /^[\w-]{1,100}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function cleanText(value, max) {
  return typeof value === "string"
    ? Array.from(value).slice(0, max).join("")
    : "";
}

function cleanId(value, fallback = null) {
  return typeof value === "string" && ID_PATTERN.test(value) ? value : fallback;
}

function cleanDate(value) {
  return typeof value === "string" && DATE_PATTERN.test(value) ? value : null;
}

function cleanTime(value) {
  return typeof value === "string" && TIME_PATTERN.test(value) ? value : null;
}

function cleanDateTime(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value))
    ? value
    : null;
}

function sanitizeChecklist(raw) {
  if (!Array.isArray(raw)) return [];
  const items = [];
  for (const entry of raw) {
    const title = cleanText(entry?.title, NOTE_LIMITS.itemTitle).trim();
    if (title === "") continue;
    items.push({
      id: cleanId(entry.id, newId()),
      title,
      description: cleanText(
        entry.description,
        NOTE_LIMITS.itemDescription,
      ).trim(),
      isDone: entry.isDone === true,
    });
  }
  return items;
}

// یادداشت سالم برمی‌گرداند یا null (اگر شناسه یا عنوانش قابل‌قبول نباشد)
function sanitizeNote(raw) {
  if (raw === null || typeof raw !== "object") return null;

  const id = cleanId(raw.id);
  const title = cleanText(raw.title, NOTE_LIMITS.title).trim();
  if (id === null || title === "") return null;

  const isDone = raw.isDone === true;
  const reminderDate = cleanDate(raw.reminderDate);
  const reminderTime = cleanTime(raw.reminderTime);
  return {
    id,
    ownerId: cleanId(raw.ownerId, CURRENT_USER_ID),
    createdById: cleanId(raw.createdById, CURRENT_USER_ID),
    title,
    description: cleanText(raw.description, NOTE_LIMITS.description).trim(),
    categoryId: cleanId(raw.categoryId),
    isUrgent: raw.isUrgent === true,
    dueDate: cleanDate(raw.dueDate),
    dueTime: cleanTime(raw.dueTime),
    // یادآور فقط وقتی فعال است که تاریخ و ساعتش هر دو درست باشند
    reminderEnabled:
      raw.reminderEnabled === true &&
      reminderDate !== null &&
      reminderTime !== null,
    reminderDate,
    reminderTime,
    isDone,
    doneAt: isDone ? cleanDateTime(raw.doneAt) : null,
    assigneeId: cleanId(raw.assigneeId),
    checklist: sanitizeChecklist(raw.checklist),
    createdAt: cleanDateTime(raw.createdAt) ?? new Date().toISOString(),
  };
}

function newId() {
  // randomUUID فقط در صفحه‌های HTTPS یا localhost هست؛ برای حالت‌های دیگر جایگزین ساده
  return (
    crypto.randomUUID?.() ??
    `n-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );
}

// ---------- خواندن و نوشتن در localStorage ----------

// فهرست یادداشت‌های سالم، یا null اگر چیزی ذخیره نشده یا خوانده نشد
function readStored() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (text === null) return null;
    const data = JSON.parse(text);
    if (data === null || data.version !== 1 || !Array.isArray(data.notes))
      return null;
    return data.notes.map(sanitizeNote).filter((note) => note !== null);
  } catch {
    return null; // خراب بودن داده یا بسته بودن localStorage؛ نباید برنامه را بخواباند
  }
}

// ذخیره می‌کند؛ اگر نشد (پر بودن حافظه، بسته بودن localStorage) خطا می‌دهد تا صفحه پیام نشان بدهد
function writeStored(list) {
  if (SEED_MODE === "empty") return; // حالت خالی فقط برای دیدن است و چیزی را نمی‌نویسد
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, notes: list }),
    );
  } catch {
    throw new Error("storage-failed"); // عمداً متن خطای مرورگر را نگه نمی‌داریم
  }
}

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
      createdById: CURRENT_USER_ID,
      title: "",
      isUrgent: false,
      dueDate: null,
      dueTime: null,
      isDone: false,
      doneAt: null,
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
  ]
    .map(sanitizeNote)
    .filter((note) => note !== null);
}

// ---------- شروع: یادداشت‌های ذخیره‌شده، یا (بار اول) نمونه‌های آزمایشی ----------
function initNotes() {
  if (SEED_MODE === "empty") return [];

  if (SEED_MODE !== "reset") {
    const stored = readStored();
    if (stored !== null) return stored;
  }

  const seeded = createMockNotes();
  try {
    writeStored(seeded);
  } catch {
    // اگر ذخیره نشد، فقط در حافظه کار می‌کنیم
  }
  return seeded;
}

let notes = initNotes();

// ---------- خواندن و تغییر ----------

// کپی عمیق برمی‌گرداند تا صفحه‌ها نتوانند محتوای انبار را از بیرون دستکاری کنند
export function getNotes() {
  return structuredClone(notes);
}

// خواندن همه یادداشت‌ها به‌صورت «وعده» (Promise)؛ وقتی سرور بیاید، خواندن زمان می‌برد و ممکن است خطا بدهد.
export async function loadNotes() {
  if (SEED_MODE === "loading") await new Promise(() => {}); // هرگز تمام نمی‌شود
  if (SEED_MODE === "error") throw new Error("load failed");
  return getNotes();
}

// یادداشت تازه می‌سازد و ذخیره می‌کند. values همان draft صفحه افزودن است.
// اگر عنوان درست نباشد یا ذخیره نشود، خطا می‌دهد.
export function addNote(values) {
  if (SEED_MODE === "save-error") throw new Error("storage-failed");

  // صفحه افزودن این را پیش از ذخیره چک می‌کند، ولی انبار هم دوباره چک می‌کند (به صفحه اعتماد نمی‌کنیم).
  // «بعد از موعد» با تأیید کاربر مجاز است و اینجا رد نمی‌شود.
  const reminderCheck = checkReminder(values);
  if (reminderCheck === "missing" || reminderCheck === "past")
    throw new Error("invalid-reminder");

  const note = sanitizeNote({
    ...values,
    id: newId(),
    ownerId: CURRENT_USER_ID,
    createdById: CURRENT_USER_ID,
    isDone: false,
    doneAt: null,
    createdAt: new Date().toISOString(),
    checklist: (values.checklist ?? []).map((item) => ({
      ...item,
      id: newId(),
      isDone: false,
    })),
  });
  if (note === null) throw new Error("invalid-note");

  const next = [...notes, note];
  writeStored(next); // اگر ذخیره نشد، خطا می‌دهد و انبار عوض نمی‌شود
  notes = next;
  return structuredClone(note);
}

// تیک می‌زند یا برمی‌دارد و یادداشت به‌روز را برمی‌گرداند (null اگر پیدا نشد یا ذخیره نشد)
export function toggleNoteDone(id) {
  const note = notes.find((item) => item.id === id);
  if (!note) return null;

  const isDone = !note.isDone;
  const updated = {
    ...note,
    isDone,
    doneAt: isDone ? new Date().toISOString() : null, // زمان تیک‌خوردن (برای قاعده فوری‌ها)
    // طبق مشخصات: تیک یادداشت ⇒ همه آیتم‌ها تیک می‌خورند، و برداشتن تیک ⇒ همه برداشته می‌شوند
    checklist: note.checklist.map((item) => ({ ...item, isDone })),
  };

  const next = notes.map((item) => (item.id === id ? updated : item));
  try {
    writeStored(next);
  } catch {
    return null; // ذخیره نشد؛ وضعیت قبلی می‌ماند
  }
  notes = next;
  return structuredClone(updated);
}
