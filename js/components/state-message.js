// state-message.js — پیام وسط صفحه برای حالت‌های خالی و خطا (عنوان، توضیح و دکمه اختیاری)

// tone: "positive" (عنوان سبز) یا "neutral" (عنوان معمولی)
// alert: true یعنی صفحه‌خوان‌ها پیام را بلافاصله اعلام کنند (برای خطا)
export function createStateMessage({
  title,
  hint,
  tone = "positive",
  alert = false,
  actionLabel,
  onAction,
}) {
  const box = document.createElement("div");
  box.className = `state-message state-message--${tone}`;
  if (alert) box.setAttribute("role", "alert");

  const titleEl = document.createElement("p");
  titleEl.className = "state-message__title";
  titleEl.textContent = title;

  const hintEl = document.createElement("p");
  hintEl.className = "state-message__hint";
  hintEl.textContent = hint;

  box.append(titleEl, hintEl);

  if (actionLabel) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary-button state-message__action";
    button.textContent = actionLabel;
    button.addEventListener("click", () => onAction?.());
    box.append(button);
  }

  return box;
}
