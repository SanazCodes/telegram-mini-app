// accordion.js — باکس بازشونده: سرتیتر (آیکون، عنوان، خلاصه، فلش) + بدنه

import { createIcon } from "./icon.js";

let nextId = 0; // برای اتصال دکمه به بدنه‌اش (aria-controls)

// body: یک المان DOM که داخل باکس می‌رود. urgent: رنگ قرمز برای آیکون و خلاصه.
export function createAccordion({ iconName, title, body, urgent = false }) {
  const box = document.createElement("section");
  box.className = "card accordion";
  if (urgent) box.classList.add("accordion--urgent");

  const bodyId = `accordion-body-${nextId++}`;

  const header = document.createElement("button");
  header.type = "button";
  header.className = "box-header accordion__header";
  header.setAttribute("aria-expanded", "false");
  header.setAttribute("aria-controls", bodyId);

  const icon = createIcon(iconName);
  icon.classList.add("box-header__icon");

  const titleEl = document.createElement("span");
  titleEl.className = "box-header__title";
  titleEl.textContent = title;

  const summary = document.createElement("span");
  summary.className = "accordion__summary";

  // دو فلش داریم؛ CSS بسته به باز یا بسته بودن یکی را نشان می‌دهد
  const chevronDown = createIcon("chevron-down");
  chevronDown.classList.add("accordion__chevron", "accordion__chevron--down");
  const chevronUp = createIcon("chevron-up");
  chevronUp.classList.add("accordion__chevron", "accordion__chevron--up");

  header.append(icon, titleEl, summary, chevronDown, chevronUp);

  const bodyEl = document.createElement("div");
  bodyEl.className = "accordion__body";
  bodyEl.id = bodyId;
  bodyEl.hidden = true; // در ابتدا بسته است
  bodyEl.append(body);

  function setOpen(isOpen) {
    header.setAttribute("aria-expanded", String(isOpen));
    bodyEl.hidden = !isOpen;
  }

  header.addEventListener("click", () => {
    setOpen(header.getAttribute("aria-expanded") !== "true");
  });

  box.append(header, bodyEl);

  return {
    element: box,
    // باز کردن از بیرون (مثلاً برای نشان دادن پیام خطا داخل باکس)
    open() {
      setOpen(true);
    },
    // خلاصه کنار عنوان، فقط وقتی باکس بسته است دیده می‌شود
    setSummary(text) {
      summary.textContent = text;
    },
  };
}
