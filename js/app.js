// نقطه شروع برنامه: از اینجا همه‌چیز راه می‌افتد.
import { initTelegram } from "./telegram.js";
import { createHeader } from "./components/header.js";
import { createBottomNav } from "./components/bottom-nav.js";
import { formatTodayFa } from "./utils/date-fa.js";

initTelegram();

// موقت: وقتی صفحه امروز ساخته شد، این بخش به js/pages/today.js می‌رود.
const app = document.getElementById("app");

const content = document.createElement("main");
content.className = "app-content";

app.replaceChildren(
  createHeader({ title: "کارهای امروز", dateText: formatTodayFa() }),
  content,
  createBottomNav({ active: "today" }),
);
