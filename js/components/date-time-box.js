// date-time-box.js — باکس «تاریخ و زمان»
// تاریخ انجام (امروز | فردا | انتخاب تاریخ)، ساعت انجام، و یادآور (کلید + تاریخ و ساعت).

import { createAccordion } from "./accordion.js";
import { createChip, setChipSelected } from "./chip.js";
import { openCalendarDialog } from "./calendar-dialog.js";
import { createDateField, createTimeField } from "./picker-field.js";
import { createSwitch } from "./switch.js";
import {
  addDays,
  formatFaTime,
  formatJalaliShort,
  fromIsoDate,
  toIsoDate,
} from "../utils/date-fa.js";

const GUIDE_TEXTS = {
  none: "بدون تاریخ؛ در «یادداشت‌ها ← بدون تاریخ» ذخیره می‌شود.",
  today: "در «امروز» نمایش داده می‌شود.",
  future: "در «یادداشت‌ها ← برنامه‌ریزی‌شده» ذخیره می‌شود.",
  past: "در «یادداشت‌ها ← کارهای عقب‌افتاده» نمایش داده می‌شود.", // موقت؛ در مشخصات نیست
};

// «امروز» و «فردا» را هر بار تازه حساب می‌کنیم تا بعد از نیمه‌شب هم درست بماند
const getTodayIso = () => toIsoDate(new Date());
const getTomorrowIso = () => toIsoDate(addDays(new Date(), 1));

// onChange(مقدارها) با هر تغییر صدا زده می‌شود. مقدارها:
// { dueDate, dueTime, reminderEnabled, reminderDate, reminderTime }
// تاریخ‌ها مثل "۲۰۲۶-۱۲-۰۱" و ساعت‌ها مثل "14:00"؛ مقدار خالی null است.
// خروجی: { element, showReminderError(text) }
export function createDateTimeBox({ onChange }) {
  const state = {
    dueDate: null,
    dueTime: null,
    reminderEnabled: false,
    reminderDate: null,
    reminderTime: null,
  };

  // تغییر توسط کاربر: ظاهر را به‌روز می‌کنیم و به بیرون خبر می‌دهیم
  function update(changes) {
    Object.assign(state, changes);
    reminderError.hidden = true; // هر تغییر، پیام خطای قبلی را برمی‌دارد
    render();
    onChange?.({ ...state });
  }

  const body = document.createElement("div");

  // ---------- تاریخ انجام ----------
  const dateLabel = document.createElement("p");
  dateLabel.className = "field-label";
  dateLabel.textContent = "تاریخ انجام";

  const chipRow = document.createElement("div");
  chipRow.className = "date-time__chips";
  chipRow.setAttribute("role", "group");
  chipRow.setAttribute("aria-label", "تاریخ انجام");

  const todayChip = createChip({
    label: "امروز",
    fill: true,
    onClick: () =>
      update({
        dueDate: state.dueDate === getTodayIso() ? null : getTodayIso(),
      }),
  });

  const tomorrowChip = createChip({
    label: "فردا",
    fill: true,
    onClick: () =>
      update({
        dueDate: state.dueDate === getTomorrowIso() ? null : getTomorrowIso(),
      }),
  });

  const customChip = createChip({
    label: "انتخاب تاریخ",
    fill: true,
    onClick: () =>
      openCalendarDialog({
        selectedIso: state.dueDate,
        onConfirm: (iso) => update({ dueDate: iso }),
      }),
  });
  customChip.setAttribute("aria-haspopup", "dialog");

  chipRow.append(todayChip, tomorrowChip, customChip);

  const guide = document.createElement("p");
  guide.className = "hint date-time__guide";

  // ---------- ساعت انجام ----------
  const dueTimeField = createTimeField({
    label: "ساعت انجام",
    onChange: (time) => update({ dueTime: time }),
  });

  // ---------- یادآور ----------
  const reminderRow = document.createElement("div");
  reminderRow.className = "switch-row date-time__reminder-row";

  const reminderLabel = document.createElement("span");
  reminderLabel.textContent = "یادآور";

  const reminderSwitch = createSwitch({
    label: "یادآور",
    onChange: (isOn) => update({ reminderEnabled: isOn }),
  });

  reminderRow.append(reminderLabel, reminderSwitch);

  const reminderFields = document.createElement("div");
  reminderFields.hidden = true; // تاریخ و ساعت یادآور فقط با روشن‌شدن کلید دیده می‌شوند
  reminderFields.append(
    createDateField({
      label: "تاریخ یادآور",
      onChange: (iso) => update({ reminderDate: iso }),
    }).element,
    createTimeField({
      label: "ساعت یادآور",
      onChange: (time) => update({ reminderTime: time }),
    }).element,
  );

  // پیام خطای یادآور زیر فیلدهای یادآور (فقط هنگام ذخیره نشان داده می‌شود)
  const reminderError = document.createElement("p");
  reminderError.className = "field-error";
  reminderError.setAttribute("role", "alert");
  reminderError.hidden = true;

  body.append(
    dateLabel,
    chipRow,
    guide,
    dueTimeField.element,
    reminderRow,
    reminderFields,
    reminderError,
  );

  const box = createAccordion({
    iconName: "calendar",
    title: "تاریخ و زمان",
    body,
  });

  // فقط ظاهر را از روی state می‌سازد (بدون خبر دادن به بیرون)
  function render() {
    const todayIso = getTodayIso();
    const isToday = state.dueDate === todayIso;
    const isTomorrow = state.dueDate === getTomorrowIso();
    const isCustom = state.dueDate !== null && !isToday && !isTomorrow;

    setChipSelected(todayChip, isToday);
    setChipSelected(tomorrowChip, isTomorrow);

    // چیپ سوم با تاریخ انتخاب‌شده، خودش را نشان می‌دهد
    const customLabel = isCustom
      ? formatJalaliShort(fromIsoDate(state.dueDate))
      : null;
    customChip.classList.toggle("is-selected", isCustom);
    customChip.textContent = customLabel ?? "انتخاب تاریخ";

    let kind = "none";
    if (state.dueDate !== null) {
      if (isToday) kind = "today";
      else if (state.dueDate > todayIso)
        kind = "future"; // قالب «سال-ماه-روز» را می‌شود با > مقایسه کرد
      else kind = "past";
    }
    guide.textContent = GUIDE_TEXTS[kind];

    reminderFields.hidden = !state.reminderEnabled;

    // خلاصه کنار عنوان باکس (فقط تاریخ و ساعت انجام)، مثل «فردا · ۱۴:۰۰»
    const dateText = isToday ? "امروز" : isTomorrow ? "فردا" : customLabel;
    const timeText = state.dueTime ? formatFaTime(state.dueTime) : null;
    box.setSummary([dateText, timeText].filter(Boolean).join(" · "));
  }

  render(); // فقط ظاهر اولیه؛ به بیرون خبر نمی‌دهیم

  return {
    element: box.element,
    // باکس را باز می‌کند و پیام خطا را زیر فیلدهای یادآور نشان می‌دهد
    showReminderError(text) {
      box.open();
      reminderError.textContent = text;
      reminderError.hidden = false;
      reminderError.scrollIntoView({ block: "nearest" });
    },
  };
}
