// chip.js — چیپ گرد (دکمه کوچک)

// fill: چیپ سهم برابر از عرض ردیف بگیرد (برای ردیف هم‌عرض مثل امروز | فردا | انتخاب تاریخ)
export function createChip({ label, dashed = false, fill = false, onClick }) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  if (dashed) chip.classList.add("chip--dashed");
  if (fill) chip.classList.add("chip--fill");
  chip.textContent = label;
  chip.addEventListener("click", () => onClick?.());
  return chip;
}

// برای چیپ‌هایی که مثل کلید روشن/خاموش می‌شوند (انتخاب‌شده یا نه)
export function setChipSelected(chip, selected) {
  chip.classList.toggle("is-selected", selected);
  // برای صفحه‌خوان‌ها: وضعیت فقط با رنگ نشان داده نمی‌شود
  chip.setAttribute("aria-pressed", String(selected));
}
