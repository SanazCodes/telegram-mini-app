// نقطه شروع برنامه: از اینجا همه‌چیز راه می‌افتد.
import { initTelegram } from "./telegram.js";
import { createTodayPage } from "./pages/today.js";
import { createAddNotePage } from "./pages/add-note.js";

initTelegram();

const app = document.getElementById("app");

function showToday() {
  app.replaceChildren(createTodayPage({ onAdd: showAddNote }));
}

function showAddNote() {
  app.replaceChildren(
    createAddNotePage({
      onBack: showToday,
      onSave: showToday, // موقت: در مرحله بعد به انبار یادداشت‌ها وصل می‌شود
    }),
  );
}

showToday();
