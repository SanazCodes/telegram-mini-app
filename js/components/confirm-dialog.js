// confirm-dialog.js — پنجره تأیید با دو دکمه (لغو | تأیید)
// مثلاً «خروج بدون ذخیره؟» یا «یادآور بعد از موعد است». نتیجه را به‌صورت وعده (Promise) می‌دهد:
//   true: کاربر تأیید کرد | false: لغو کرد (دکمه لغو یا کلید Esc)

let nextId = 0; // برای اتصال عنوان و متن به پنجره (دسترسی‌پذیری)

export function openConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
}) {
  return new Promise((resolve) => {
    const opener = document.activeElement; // بعد از بستن، فوکوس را به همین‌جا برمی‌گردانیم
    const id = nextId++;

    const overlay = document.createElement("div");
    overlay.className = "dialog-overlay dialog-overlay--center";

    const dialog = document.createElement("div");
    dialog.className = "confirm-dialog";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", `confirm-title-${id}`);
    dialog.setAttribute("aria-describedby", `confirm-message-${id}`);

    const titleEl = document.createElement("h2");
    titleEl.className = "confirm-dialog__title";
    titleEl.id = `confirm-title-${id}`;
    titleEl.textContent = title;

    const messageEl = document.createElement("p");
    messageEl.className = "confirm-dialog__message";
    messageEl.id = `confirm-message-${id}`;
    messageEl.textContent = message;

    const actions = document.createElement("div");
    actions.className = "confirm-dialog__actions";

    // لغو اول می‌آید (در صفحه راست‌چین سمت راست) و تأیید بعد از آن، مثل پنجره تقویم
    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "secondary-button";
    cancelButton.textContent = cancelLabel;
    cancelButton.addEventListener("click", () => close(false));

    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.className = "primary-button";
    confirmButton.textContent = confirmLabel;
    confirmButton.addEventListener("click", () => close(true));

    actions.append(cancelButton, confirmButton);
    dialog.append(titleEl, messageEl, actions);
    overlay.append(dialog);

    function close(result) {
      document.removeEventListener("keydown", onKeyDown);
      overlay.remove();
      opener?.focus?.();
      resolve(result);
    }

    function onKeyDown(event) {
      if (event.key === "Escape") {
        close(false);
        return;
      }
      // فوکوس داخل پنجره می‌ماند: Tab بین دو دکمه می‌چرخد
      if (event.key === "Tab") {
        const first = cancelButton;
        const last = confirmButton;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.append(overlay);
    cancelButton.focus(); // فوکوس اولیه روی گزینه امن‌تر (لغو)
  });
}
