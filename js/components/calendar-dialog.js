// calendar-dialog.js — پنجره تقویم شمسی برای انتخاب تاریخ (فلش ماه، روزها، انصراف | تأیید)

import { createIcon } from "./icon.js";
import {
  PERSIAN_MONTHS,
  WEEKDAY_LETTERS,
  formatFaNumber,
  firstWeekdayIndex,
  fromIsoDate,
  fromJalali,
  jalaliMonthLength,
  toIsoDate,
  toJalali,
} from "../utils/date-fa.js";

// دکمه فلش ماه قبل/بعد؛ modifier یعنی "prev" یا "next" (اندازه آیکونشان در CSS تعیین می‌شود)
function createNavButton({ label, iconName, modifier, onClick }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `calendar__nav calendar__nav--${modifier}`;
  button.setAttribute("aria-label", label);
  button.append(createIcon(iconName));
  button.addEventListener("click", onClick);
  return button;
}

// دکمه ماه یا سال با فلش کوچک (فعلاً فقط ظاهر؛ رفتارش هنوز تصمیم نشده)
function createPeriodButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "calendar__period";

  const text = document.createElement("span");
  button.append(text, createIcon("chevron-down"));

  return { button, setText: (value) => (text.textContent = value) };
}

// selectedIso: تاریخ انتخاب‌شده فعلی ("۲۰۲۶-۱۲-۰۱") یا null
// onConfirm(iso): بعد از لمس «تأیید»
export function openCalendarDialog({ selectedIso, onConfirm }) {
  const opener = document.activeElement; // بعد از بستن، فوکوس را به همین‌جا برمی‌گردانیم
  const todayIso = toIsoDate(new Date());

  // ماهی که اول نشان می‌دهیم: ماه تاریخ انتخاب‌شده، وگرنه ماه امروز
  const start = toJalali(selectedIso ? fromIsoDate(selectedIso) : new Date());
  let viewYear = start.year;
  let viewMonth = start.month;
  let pickedIso = selectedIso; // انتخاب موقت؛ تا «تأیید» ذخیره نمی‌شود

  // ---------- قاب ----------
  const overlay = document.createElement("div");
  overlay.className = "dialog-overlay";

  const dialog = document.createElement("div");
  dialog.className = "calendar";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", "انتخاب تاریخ");
  dialog.tabIndex = -1; // تا بتوانیم فوکوس را بعد از باز شدن به آن بدهیم

  // ---------- سربرگ: ماه قبل | ماه و سال | ماه بعد ----------
  const header = document.createElement("div");
  header.className = "calendar__header";

  const prevButton = createNavButton({
    label: "ماه قبل",
    iconName: "chevron-right",
    modifier: "prev",
    onClick: () => changeMonth(-1),
  });
  const nextButton = createNavButton({
    label: "ماه بعد",
    iconName: "chevron-left",
    modifier: "next",
    onClick: () => changeMonth(1),
  });

  const periods = document.createElement("div");
  periods.className = "calendar__periods";
  const monthButton = createPeriodButton();
  const yearButton = createPeriodButton();
  periods.append(monthButton.button, yearButton.button);

  header.append(prevButton, periods, nextButton);

  // ---------- نام ستون‌ها و روزها ----------
  const weekdays = document.createElement("div");
  weekdays.className = "calendar__grid";
  for (const letter of WEEKDAY_LETTERS) {
    const cell = document.createElement("span");
    cell.className = "calendar__weekday";
    cell.textContent = letter;
    weekdays.append(cell);
  }

  const days = document.createElement("div");
  days.className = "calendar__grid calendar__days";

  // ---------- دکمه‌های پایین ----------
  const footer = document.createElement("div");
  footer.className = "calendar__footer";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "calendar__cancel";
  cancelButton.textContent = "انصراف";
  cancelButton.addEventListener("click", close);

  const confirmButton = document.createElement("button");
  confirmButton.type = "button";
  confirmButton.className = "primary-button calendar__confirm";
  confirmButton.textContent = "تأیید";
  confirmButton.addEventListener("click", () => {
    close();
    onConfirm?.(pickedIso);
  });

  footer.append(cancelButton, confirmButton);

  dialog.append(header, weekdays, days, footer);
  overlay.append(dialog);

  // ---------- رفتار ----------
  function changeMonth(step) {
    viewMonth += step;
    if (viewMonth < 1) {
      viewMonth = 12;
      viewYear -= 1;
    } else if (viewMonth > 12) {
      viewMonth = 1;
      viewYear += 1;
    }
    render();
  }

  function render() {
    monthButton.setText(PERSIAN_MONTHS[viewMonth - 1]);
    yearButton.setText(formatFaNumber(viewYear));
    confirmButton.disabled = pickedIso === null; // بدون انتخاب روز، تأیید معنی ندارد

    const cells = [];

    // خانه‌های خالی قبل از روز اول ماه
    for (let i = 0; i < firstWeekdayIndex(viewYear, viewMonth); i++) {
      cells.push(document.createElement("span"));
    }

    const length = jalaliMonthLength(viewYear, viewMonth);
    for (let day = 1; day <= length; day++) {
      const iso = toIsoDate(fromJalali(viewYear, viewMonth, day));

      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar__day";
      button.textContent = formatFaNumber(day);
      button.setAttribute("aria-pressed", String(iso === pickedIso));

      if (iso === todayIso) {
        button.classList.add("is-today");
        button.setAttribute("aria-label", `امروز، ${formatFaNumber(day)}`);
      }

      button.addEventListener("click", () => {
        pickedIso = iso;
        render();
      });

      cells.push(button);
    }

    days.replaceChildren(...cells);
  }

  function close() {
    document.removeEventListener("keydown", onKeyDown);
    overlay.remove();
    opener?.focus?.();
  }

  function onKeyDown(event) {
    if (event.key === "Escape") close();
  }

  document.addEventListener("keydown", onKeyDown);
  document.body.append(overlay);
  render();
  dialog.focus();
}
