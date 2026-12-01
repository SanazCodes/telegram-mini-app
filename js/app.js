// نقطه شروع برنامه: از اینجا همه‌چیز راه می‌افتد.
import { initTelegram } from "./telegram.js";
import { createHeader } from "./components/header.js";
import { createBottomNav } from "./components/bottom-nav.js";
import { createAddNotePage } from "./pages/add-note.js";
import { formatTodayFa } from "./utils/date-fa.js";

initTelegram();

const app = document.getElementById("app");

// موقت: وقتی صفحه امروز ساخته شد، این بخش به js/pages/today.js می‌رود.
function showToday() {
  const content = document.createElement("main");
  content.className = "app-content";

  app.replaceChildren(
    createHeader({ title: "کارهای امروز", dateText: formatTodayFa() }),
    content,
    createBottomNav({ active: "today", onAdd: showAddNote }),
  );
}

function showAddNote() {
  app.replaceChildren(
    createAddNotePage({
      onBack: showToday,
      onSave: showToday, // موقت: ذخیره‌سازی واقعی بعد از ساخت لایه داده می‌آید
    }),
  );
}

showToday();
