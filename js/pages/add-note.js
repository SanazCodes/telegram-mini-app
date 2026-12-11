// add-note.js — صفحه «یادداشت جدید»
// فعلاً: عنوان، توضیحات، چک‌لیست، دسته، تاریخ و زمان، اولویت، واگذاری و دکمه ذخیره.
import { createPageHeader } from "../components/page-header.js";
import { createAccordion } from "../components/accordion.js";
import { createCategoryPicker } from "../components/category-picker.js";
import { createAssigneeList } from "../components/assignee-list.js";
import { createChecklistBox } from "../components/checklist-box.js";
import { createDateTimeBox } from "../components/date-time-box.js";
import { createSwitch } from "../components/switch.js";
import { openConfirmDialog } from "../components/confirm-dialog.js";
import { categories } from "../data/categories.js";
import { NOTE_LIMITS } from "../data/notes.js";
import { friends } from "../data/friends.js";
import { checkReminder } from "../logic/reminder.js";

// کارت عنوان و توضیحات
function createFieldsCard({ onTitleInput, onDescriptionInput }) {
  const card = document.createElement("div");
  card.className = "card add-note__fields";

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.className = "add-note__title";
  titleInput.placeholder = "عنوان یادداشت";
  titleInput.setAttribute("aria-label", "عنوان یادداشت");
  titleInput.maxLength = NOTE_LIMITS.title;
  titleInput.addEventListener("input", () => onTitleInput(titleInput.value));

  const divider = document.createElement("div");
  divider.className = "add-note__divider";
  divider.setAttribute("aria-hidden", "true");

  const descriptionInput = document.createElement("textarea");
  descriptionInput.className = "add-note__description";
  descriptionInput.placeholder = "چی می‌خوای یادداشت کنی؟";
  descriptionInput.setAttribute("aria-label", "توضیحات");
  descriptionInput.maxLength = NOTE_LIMITS.description;
  descriptionInput.addEventListener("input", () =>
    onDescriptionInput(descriptionInput.value),
  );

  card.append(titleInput, divider, descriptionInput);
  return card;
}

// باکس اولویت: کلید «فوری» + راهنما
function createPriorityBox({ onUrgentChange }) {
  const row = document.createElement("div");
  row.className = "switch-row";

  const label = document.createElement("span");
  label.textContent = "فوری";

  const body = document.createElement("div");

  // خلاصه کنار عنوان باکس را بعد از ساخته شدن باکس تنظیم می‌کنیم
  const urgentSwitch = createSwitch({
    label: "فوری",
    onChange: (isOn) => {
      priority.setSummary(isOn ? "فوری" : "");
      onUrgentChange(isOn);
    },
  });

  row.append(label, urgentSwitch);

  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = "یادداشت فوری بالای کارهای امروز می‌آید.";

  body.append(row, hint);

  const priority = createAccordion({
    iconName: "urgent",
    title: "اولویت",
    body,
    urgent: true,
  });
  return priority.element;
}

// باکس واگذاری به دیگران
function createAssignBox({ onAssigneeChange }) {
  // دوست انتخاب‌شده، خلاصه کنار عنوان باکس می‌شود (برای «بدون واگذاری» خالی)
  const list = createAssigneeList({
    friends,
    onChange: (friend) => {
      assign.setSummary(friend ? friend.name : "");
      onAssigneeChange(friend ? friend.id : null);
    },
  });

  const assign = createAccordion({
    iconName: "user-plus",
    title: "واگذاری به دیگران",
    body: list,
  });
  return assign.element;
}

// نوار پایین با دکمه ذخیره (و پیام خطای ذخیره)
function createSaveBar({ onSave }) {
  const bar = document.createElement("div");
  bar.className = "action-bar";

  // پیام خطا بالای دکمه؛ role="alert" یعنی صفحه‌خوان‌ها بلافاصله آن را می‌خوانند
  const error = document.createElement("p");
  error.className = "action-bar__error";
  error.setAttribute("role", "alert");
  error.hidden = true;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "primary-button";
  button.textContent = "ذخیره";
  button.disabled = true; // عنوان الزامی است؛ تا پر نشود ذخیره غیرفعال می‌ماند
  button.addEventListener("click", () => onSave());

  bar.append(error, button);

  return {
    element: bar,
    setEnabled(enabled) {
      button.disabled = !enabled;
    },
    showError(text) {
      error.textContent = text;
      error.hidden = false;
    },
    clearError() {
      error.hidden = true;
    },
  };
}

// پیام‌های اعتبارسنجی یادآور (در مشخصات نیست؛ متن‌ها از ما)
const REMINDER_MESSAGES = {
  missing: "برای یادآور، هم تاریخ و هم ساعت لازم است.",
  past: "زمان یادآور گذشته است. زمانی در آینده انتخاب کن.",
};

// onBack و onSave را app.js می‌دهد؛ صفحه نمی‌داند بعد از آن‌ها به کجا می‌رویم.
// onSave اگر خطا بدهد، یعنی ذخیره نشده.
export function createAddNotePage({ onBack, onSave }) {
  // هر چه کاربر وارد می‌کند اینجا جمع می‌شود
  const draft = {
    title: "",
    description: "",
    checklist: [], // آیتم‌ها: [{ title, description }]
    categoryId: null,
    dueDate: null, // به‌صورت «سال-ماه-روز» میلادی، مثل "۲۰۲۶-۱۲-۰۱"
    dueTime: null, // مثل "14:00"
    reminderEnabled: false,
    reminderDate: null,
    reminderTime: null,
    isUrgent: false,
    assigneeId: null,
  };

  // عکسی از حالت اول؛ با آن می‌فهمیم کاربر چیزی را عوض کرده یا نه
  const initialSnapshot = JSON.stringify(draft);
  const hasChanges = () => JSON.stringify(draft) !== initialSnapshot;

  const screen = document.createElement("div");
  screen.className = "screen";

  const header = createPageHeader({
    title: "یادداشت جدید",
    onBack: handleBack,
  });

  const saveBar = createSaveBar({ onSave: handleSave });

  // جلوی ثبت تکراری با چند لمس و باز شدن چند پنجره پشت‌سرهم را می‌گیرد
  let isBusy = false;

  async function handleSave() {
    if (isBusy) return;
    isBusy = true;
    saveBar.clearError();

    // اعتبارسنجی یادآور: ناقص یا گذشته ذخیره نمی‌شود، «بعد از موعد» با تأیید ذخیره می‌شود
    const reminderCheck = checkReminder(draft);
    if (reminderCheck === "missing" || reminderCheck === "past") {
      dateTimeBox.showReminderError(REMINDER_MESSAGES[reminderCheck]);
      isBusy = false;
      return;
    }
    if (reminderCheck === "after-due") {
      const keep = await openConfirmDialog({
        title: "یادآور بعد از موعد است",
        message:
          "زمان یادآور بعد از موعد انجام یادداشت است. با همین زمان ذخیره شود؟",
        confirmLabel: "ذخیره",
        cancelLabel: "تغییر زمان",
      });
      if (!keep) {
        isBusy = false;
        return;
      }
    }

    saveBar.setEnabled(false);
    try {
      onSave?.({ ...draft });
    } catch {
      // ذخیره نشد: همین‌جا می‌مانیم و چیزهایی که کاربر نوشته پاک نمی‌شود.
      // متن خطای مرورگر را نمایش یا لاگ نمی‌کنیم، چون ممکن است بخشی از یادداشت در آن باشد.
      saveBar.showError("ذخیره نشد. دوباره تلاش کن.");
      isBusy = false;
      saveBar.setEnabled(draft.title.trim() !== "");
    }
  }

  // بازگشت: اگر چیزی عوض شده، اول تأیید می‌گیریم
  async function handleBack() {
    if (isBusy) return;
    if (hasChanges()) {
      isBusy = true;
      const leave = await openConfirmDialog({
        title: "خروج بدون ذخیره؟",
        message: "تغییراتی که ذخیره نکرده‌ای از بین می‌رود.",
        confirmLabel: "خروج",
        cancelLabel: "ماندن",
      });
      isBusy = false;
      if (!leave) return;
    }
    onBack?.();
  }

  const content = document.createElement("main");
  content.className = "app-content add-note__content";

  // در بوم، باکس‌های چک‌لیست و تاریخ و زمان ۱۶ پیکسل از باکس بالایی‌شان فاصله دارند
  const checklistBox = createChecklistBox({
    onChange: (items) => {
      draft.checklist = items;
    },
  });
  checklistBox.classList.add("add-note__gap-before");

  const dateTimeBox = createDateTimeBox({
    onChange: (values) => {
      Object.assign(draft, values); // مقدارهای تاریخ و ساعت و یادآور را در draft کپی می‌کند
    },
  });
  dateTimeBox.element.classList.add("add-note__gap-before");

  // ترتیب باکس‌ها همان ترتیب بوم است.
  content.append(
    createFieldsCard({
      onTitleInput: (value) => {
        draft.title = value;
        saveBar.setEnabled(value.trim() !== "");
      },
      onDescriptionInput: (value) => {
        draft.description = value;
      },
    }),
    checklistBox,
    createCategoryPicker({
      categories,
      onChange: (id) => {
        draft.categoryId = id;
      },
    }),
    dateTimeBox.element,
    createPriorityBox({
      onUrgentChange: (isOn) => {
        draft.isUrgent = isOn;
      },
    }),
    createAssignBox({
      onAssigneeChange: (id) => {
        draft.assigneeId = id;
      },
    }),
  );

  screen.append(header, content, saveBar.element);
  return screen;
}
