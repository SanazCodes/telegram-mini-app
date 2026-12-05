// picker-field.js — فیلد انتخاب‌گر (در بوم: in): برچسب + کادری که مقدار را نشان می‌دهد
// و با لمس، انتخاب‌گر باز می‌شود. دو نوع دارد: تاریخ (تقویم شمسی) و ساعت (انتخاب‌گر ساعت خود دستگاه).

import { createIcon } from "./icon.js";
import { openCalendarDialog } from "./calendar-dialog.js";
import {
  formatFaTime,
  formatJalaliShort,
  fromIsoDate,
} from "../utils/date-fa.js";

// برچسب بالا + متن مقدار + فلش ته کادر. tagName: "button" یا "div"
function createShell({ label, placeholder, tagName }) {
  const wrapper = document.createElement("div");

  const labelEl = document.createElement("p");
  labelEl.className = "field-label";
  labelEl.textContent = label;

  const field = document.createElement(tagName);
  field.className = "picker-field";

  const text = document.createElement("span");
  field.append(text, createIcon("chevron-left"));

  wrapper.append(labelEl, field);

  // value: متن مقدار یا null (یعنی هنوز چیزی انتخاب نشده و راهنما را نشان می‌دهیم)
  function setText(value) {
    text.textContent = value ?? placeholder;
    text.classList.toggle("picker-field__value--empty", value === null);
  }

  return { wrapper, field, setText };
}

// فیلد تاریخ: لمس، تقویم شمسی را باز می‌کند. مقدار به‌صورت "سال-ماه-روز" میلادی است.
export function createDateField({
  label,
  placeholder = "انتخاب تاریخ",
  onChange,
}) {
  const { wrapper, field, setText } = createShell({
    label,
    placeholder,
    tagName: "button",
  });
  field.type = "button";
  field.setAttribute("aria-haspopup", "dialog");

  let value = null;

  function render() {
    setText(value ? formatJalaliShort(fromIsoDate(value)) : null);
  }

  field.addEventListener("click", () => {
    openCalendarDialog({
      selectedIso: value,
      onConfirm: (iso) => {
        value = iso;
        render();
        onChange?.(value);
      },
    });
  });

  render();
  return { element: wrapper };
}

// فیلد ساعت: یک <input type="time"> نامرئی کل کادر را می‌پوشاند؛ لمس، انتخاب‌گر ساعت خود
// دستگاه را باز می‌کند و متن زیبای فارسی را ما نشان می‌دهیم. مقدار مثل "14:00" است.
export function createTimeField({
  label,
  placeholder = "انتخاب ساعت",
  onChange,
}) {
  const { wrapper, field, setText } = createShell({
    label,
    placeholder,
    tagName: "div",
  });
  field.classList.add("picker-field--time");

  const input = document.createElement("input");
  input.type = "time";
  input.className = "picker-field__native";
  input.setAttribute("aria-label", label);
  field.append(input);

  function render() {
    setText(input.value ? formatFaTime(input.value) : null);
  }

  function handleChange() {
    render();
    onChange?.(input.value || null);
  }
  input.addEventListener("input", handleChange);
  input.addEventListener("change", handleChange);

  // در دسکتاپ، لمس وسط ورودی فقط یک بخش ساعت را فوکوس می‌کند؛ این خط خود انتخاب‌گر را باز می‌کند
  input.addEventListener("click", () => {
    try {
      input.showPicker?.();
    } catch {
      // اگر مرورگر اجازه نداد، انتخاب‌گر پیش‌فرض خودش کار می‌کند
    }
  });

  render();
  return { element: wrapper };
}
