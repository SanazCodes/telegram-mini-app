// bottom-nav.js — منوی پایین: امروز | افزودن | یادداشت‌ها
import { createIcon } from "./icon.js";

// ترتیب در کد همان ترتیب از راست به چپ است (چون صفحه RTL است)
const TABS = {
  today: { label: "امروز", icon: "sun" },
  notes: { label: "یادداشت‌ها", icon: "notes" },
};

function createTab(id, activeId) {
  const tab = TABS[id];

  const link = document.createElement("a");
  link.href = "#";
  link.className = "bottom-nav__tab";

  if (id === activeId) {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page"); // برای صفحه‌خوان‌ها: صفحه فعلی
  }

  const text = document.createElement("span");
  text.textContent = tab.label;

  link.append(createIcon(tab.icon), text);

  // فعلاً مسیریاب نداریم؛ جلوی تغییر آدرس را می‌گیریم.
  // تلگرام داده‌های راه‌اندازی را در بخش hash آدرس می‌فرستد و ما نباید آن را دست بزنیم.
  link.addEventListener("click", (event) => event.preventDefault());

  return link;
}

function createAddButton(onAdd) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "bottom-nav__add";
  button.setAttribute("aria-label", "افزودن یادداشت");
  button.addEventListener("click", () => onAdd?.());

  const circle = document.createElement("span");
  circle.className = "bottom-nav__add-circle";
  circle.append(createIcon("plus"));

  const text = document.createElement("span");
  text.textContent = "افزودن";

  button.append(circle, text);
  return button;
}

// active: "today" یا "notes"؛ onAdd: تابعی که با لمس «افزودن» صدا زده می‌شود
export function createBottomNav({ active, onAdd }) {
  const nav = document.createElement("nav");
  nav.className = "bottom-nav";
  nav.setAttribute("aria-label", "ناوبری اصلی");

  nav.append(
    createTab("today", active),
    createAddButton(onAdd),
    createTab("notes", active),
  );
  return nav;
}
