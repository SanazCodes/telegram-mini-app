// date-time-box.js — باکس «تاریخ و زمان»
// فعلاً فقط بخش تاریخ انجام: امروز | فردا | انتخاب تاریخ. ساعت و یادآور در مرحله بعد می‌آیند.

import { createAccordion } from "./accordion.js";
import { createChip, setChipSelected } from "./chip.js";
import { openCalendarDialog } from "./calendar-dialog.js";
import {
  addDays,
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

// onChange(iso یا null) با هر تغییر تاریخ؛ iso مثل "۲۰۲۶-۱۲-۰۱"
export function createDateTimeBox({ onChange }) {
  let dueIso = null; // تاریخ انجام؛ null یعنی بدون تاریخ

  const body = document.createElement("div");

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
    onClick: () => setDate(dueIso === getTodayIso() ? null : getTodayIso()),
  });

  const tomorrowChip = createChip({
    label: "فردا",
    fill: true,
    onClick: () =>
      setDate(dueIso === getTomorrowIso() ? null : getTomorrowIso()),
  });

  const customChip = createChip({
    label: "انتخاب تاریخ",
    fill: true,
    onClick: () =>
      openCalendarDialog({
        selectedIso: dueIso,
        onConfirm: (iso) => setDate(iso),
      }),
  });
  customChip.setAttribute("aria-haspopup", "dialog");

  chipRow.append(todayChip, tomorrowChip, customChip);

  const guide = document.createElement("p");
  guide.className = "hint date-time__guide";

  body.append(dateLabel, chipRow, guide);

  const box = createAccordion({
    iconName: "calendar",
    title: "تاریخ و زمان",
    body,
  });

  // فقط ظاهر را از روی dueIso می‌سازد (بدون خبر دادن به بیرون)
  function render() {
    const todayIso = getTodayIso();
    const isToday = dueIso === todayIso;
    const isTomorrow = dueIso === getTomorrowIso();
    const isCustom = dueIso !== null && !isToday && !isTomorrow;

    setChipSelected(todayChip, isToday);
    setChipSelected(tomorrowChip, isTomorrow);

    // چیپ سوم با تاریخ انتخاب‌شده، خودش را نشان می‌دهد
    customChip.classList.toggle("is-selected", isCustom);
    customChip.textContent = isCustom
      ? formatJalaliShort(fromIsoDate(dueIso))
      : "انتخاب تاریخ";

    let kind = "none";
    if (dueIso !== null) {
      if (isToday) kind = "today";
      else if (dueIso > todayIso)
        kind = "future"; // قالب «سال-ماه-روز» را می‌شود با > مقایسه کرد
      else kind = "past";
    }
    guide.textContent = GUIDE_TEXTS[kind];

    // خلاصه کنار عنوان باکس، فقط وقتی بسته است دیده می‌شود
    if (isToday) box.setSummary("امروز");
    else if (isTomorrow) box.setSummary("فردا");
    else if (isCustom) box.setSummary(formatJalaliShort(fromIsoDate(dueIso)));
    else box.setSummary("");
  }

  // تغییر توسط کاربر: ذخیره، ظاهر، و خبر به بیرون
  function setDate(iso) {
    dueIso = iso;
    render();
    onChange?.(dueIso);
  }

  render(); // فقط ظاهر اولیه؛ به بیرون خبر نمی‌دهیم
  return box.element;
}
