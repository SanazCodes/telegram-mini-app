// page-header.js — سربرگ صفحه‌های ثانویه: فلش بازگشت + عنوان
import { createIcon } from "./icon.js";

// onBack: تابعی که با لمس فلش صدا زده می‌شود (خود کامپوننت نمی‌داند «بازگشت» یعنی کجا)
export function createPageHeader({ title, onBack }) {
  const header = document.createElement("header");
  header.className = "page-header";

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "page-header__back";
  backButton.setAttribute("aria-label", "بازگشت");
  backButton.append(createIcon("chevron-right"));
  backButton.addEventListener("click", () => onBack?.());

  const heading = document.createElement("h1");
  heading.className = "page-header__title";
  heading.textContent = title;

  header.append(backButton, heading);
  return header;
}
