// add-note.js — صفحه «یادداشت جدید» (فعلاً: عنوان، توضیحات و دکمه ذخیره)
import { createPageHeader } from "../components/page-header.js";

// onBack و onSave را app.js می‌دهد؛ صفحه نمی‌داند بعد از آن‌ها به کجا می‌رویم.
export function createAddNotePage({ onBack, onSave }) {
  const screen = document.createElement("div");
  screen.className = "screen";

  const header = createPageHeader({ title: "یادداشت جدید", onBack });

  // ---------- محتوا ----------
  const content = document.createElement("main");
  content.className = "app-content add-note__content";

  const fields = document.createElement("div");
  fields.className = "card add-note__fields";

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.className = "add-note__title";
  titleInput.placeholder = "عنوان یادداشت";
  titleInput.setAttribute("aria-label", "عنوان یادداشت");

  const divider = document.createElement("div");
  divider.className = "add-note__divider";
  divider.setAttribute("aria-hidden", "true");

  const descriptionInput = document.createElement("textarea");
  descriptionInput.className = "add-note__description";
  descriptionInput.placeholder = "چی می‌خوای یادداشت کنی؟";
  descriptionInput.setAttribute("aria-label", "توضیحات");

  fields.append(titleInput, divider, descriptionInput);
  content.append(fields);

  // ---------- نوار ذخیره ----------
  const bar = document.createElement("div");
  bar.className = "action-bar";

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "primary-button";
  saveButton.textContent = "ذخیره";
  saveButton.disabled = true; // عنوان الزامی است؛ تا پر نشود ذخیره غیرفعال می‌ماند

  bar.append(saveButton);

  // با هر تایپ در عنوان، وضعیت دکمه را دوباره حساب می‌کنیم
  titleInput.addEventListener("input", () => {
    saveButton.disabled = titleInput.value.trim() === "";
  });

  saveButton.addEventListener("click", () => onSave?.());

  screen.append(header, content, bar);
  return screen;
}
