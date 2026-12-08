// checklist-box.js — باکس «چک‌لیست»: فهرست آیتم‌ها + ردیف افزودن آیتم
// هر آیتم یک عنوان دارد و یک توضیحات اختیاری (مثل «۲ عدد»).

import { createAccordion } from "./accordion.js";
import { createIcon } from "./icon.js";
import { formatFaNumber } from "../utils/date-fa.js";
import { NOTE_LIMITS } from "../data/notes.js";

// onChange(فهرست آیتم‌ها) با هر تغییر؛ فهرست مثل [{ title, description }, ...] به همان ترتیب
export function createChecklistBox({ onChange }) {
  let items = []; // هر آیتم: { id, title, description }؛ id فقط برای حذف است
  let nextId = 1;

  // ---------- فهرست آیتم‌ها ----------
  const list = document.createElement("ul");
  list.className = "checklist__items";
  list.setAttribute("role", "list"); // وقتی list-style را برمی‌داریم، بعضی صفحه‌خوان‌ها فهرست را نمی‌شناسند

  // ---------- ردیف افزودن ----------
  const addRow = document.createElement("div");
  addRow.className = "checklist__add";

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.className = "text-field";
  titleInput.placeholder = "آیتم جدید...";
  titleInput.setAttribute("aria-label", "عنوان آیتم");
  titleInput.maxLength = NOTE_LIMITS.itemTitle;

  const descriptionInput = document.createElement("input");
  descriptionInput.type = "text";
  descriptionInput.className = "text-field checklist__description-input";
  descriptionInput.placeholder = "توضیحات";
  descriptionInput.setAttribute("aria-label", "توضیحات (اختیاری)");
  descriptionInput.maxLength = NOTE_LIMITS.itemDescription;

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "checklist__add-button";
  addButton.setAttribute("aria-label", "افزودن آیتم");
  addButton.append(createIcon("plus"));

  addRow.append(titleInput, descriptionInput, addButton);

  const hint = document.createElement("p");
  hint.className = "hint checklist__hint";
  hint.textContent = "با افزودن آیتم، یادداشت خودکار چک‌لیست می‌شود.";

  const body = document.createElement("div");
  body.append(list, addRow, hint);

  const box = createAccordion({
    iconName: "list-checks",
    title: "چک‌لیست",
    body,
  });

  // ---------- رفتار ----------
  function render() {
    const rows = items.map((item) => {
      const row = document.createElement("li");
      row.className = "checklist__item";

      const title = document.createElement("span");
      title.className = "checklist__title";
      title.textContent = item.title; // textContent: متن کاربر فقط «متن» است

      row.append(title);

      if (item.description !== "") {
        const description = document.createElement("span");
        description.className = "checklist__description";
        description.textContent = item.description;
        row.append(description);
      }

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "checklist__remove";
      removeButton.setAttribute("aria-label", `حذف آیتم «${item.title}»`);
      removeButton.append(createIcon("x"));
      removeButton.addEventListener("click", () => removeItem(item.id));
      row.append(removeButton);

      return row;
    });
    list.replaceChildren(...rows);

    // خلاصه کنار عنوان باکس، مثل «۳ آیتم»
    box.setSummary(
      items.length > 0 ? `${formatFaNumber(items.length)} آیتم` : "",
    );
  }

  function notify() {
    onChange?.(items.map(({ title, description }) => ({ title, description })));
  }

  // newItems: فهرست {title, description}
  function addItems(newItems) {
    for (const item of newItems) {
      items.push({
        id: nextId++,
        title: item.title,
        description: item.description,
      });
    }
    render();
    notify();
  }

  function removeItem(id) {
    items = items.filter((item) => item.id !== id);
    render();
    notify();
  }

  // آیتم را از دو فیلد می‌سازد؛ عنوان خالی پذیرفته نمی‌شود
  function addFromFields() {
    const title = titleInput.value.trim();
    if (title === "") {
      titleInput.focus();
      return;
    }
    addItems([{ title, description: descriptionInput.value.trim() }]);
    titleInput.value = "";
    descriptionInput.value = "";
    titleInput.focus(); // آماده برای آیتم بعدی
  }

  addButton.addEventListener("click", addFromFields);

  for (const input of [titleInput, descriptionInput]) {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        addFromFields();
      }
    });
  }

  // چسباندن چند خط یکجا: هر خط یک آیتم می‌شود
  titleInput.addEventListener("paste", (event) => {
    const text = event.clipboardData?.getData("text") ?? "";
    if (!/[\r\n]/.test(text)) return; // یک خط: رفتار عادی چسباندن

    event.preventDefault();
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line !== "");
    addItems(
      lines.map((line) => ({
        title: Array.from(line).slice(0, NOTE_LIMITS.itemTitle).join(""),
        description: "",
      })),
    );
  });

  render(); // فقط ظاهر اولیه؛ به بیرون خبر نمی‌دهیم
  return box.element;
}
