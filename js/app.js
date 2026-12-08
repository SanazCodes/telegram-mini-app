// نقطه شروع برنامه: از اینجا همه‌چیز راه می‌افتد.
import { initTelegram } from "./telegram.js";
import { createTodayPage } from "./pages/today.js";
import { createAddNotePage } from "./pages/add-note.js";
import { addNote } from "./data/notes.js";

initTelegram();

const app = document.getElementById("app");

// بعد از ذخیره، چند لحظه لمس‌ها را نادیده می‌گیریم: لمس دومِ یک «دوبار لمس» روی «ذخیره»
// نباید روی دکمه «+» صفحه امروز (که همان‌جا قرار دارد) بنشیند و صفحه افزودن را دوباره باز کند.
function ignoreTapsBriefly() {
  app.style.pointerEvents = "none";
  setTimeout(() => {
    app.style.pointerEvents = "";
  }, 400);
}

function showToday() {
  app.replaceChildren(createTodayPage({ onAdd: showAddNote }));
}

function showAddNote() {
  app.replaceChildren(
    createAddNotePage({
      onBack: showToday,
      // اگر addNote خطا بدهد، صفحه افزودن می‌ماند و پیام خطا نشان می‌دهد
      onSave: (values) => {
        addNote(values);
        showToday();
        ignoreTapsBriefly();
      },
    }),
  );
}

showToday();
