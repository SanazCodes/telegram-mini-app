// chip.js — چیپ گرد (دکمه کوچک)

export function createChip({ label, dashed = false, onClick }) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chip";
  if (dashed) chip.classList.add("chip--dashed");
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
