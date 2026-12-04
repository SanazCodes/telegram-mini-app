// assignee-list.js — فهرست تک‌انتخابی واگذاری: «بدون واگذاری»، دوستان، «دعوت از دوستان»

import { createIcon } from "./icon.js";

const NO_ASSIGNEE = "none"; // شناسه ردیف «بدون واگذاری»

function createAvatar(className) {
  const avatar = document.createElement("span");
  avatar.className = `assignee-list__avatar ${className}`.trim();
  return avatar;
}

function createRow({ avatar, label, className = "" }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `assignee-list__row ${className}`.trim();

  const name = document.createElement("span");
  name.className = "assignee-list__name";
  name.textContent = label;

  button.append(avatar, name);
  return button;
}

// friends: فهرست {id, name}
// onChange(دوست یا null) با هر انتخاب؛ onInvite با لمس «دعوت از دوستان»
export function createAssigneeList({ friends, onChange, onInvite }) {
  const list = document.createElement("div");
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", "واگذاری به دیگران");

  const rows = new Map(); // شناسه ردیف ← دکمه‌اش

  // فقط ظاهر ردیف‌ها را به‌روز می‌کند (بدون خبر دادن به بیرون)
  function showSelected(id) {
    for (const [rowId, button] of rows) {
      button.setAttribute("aria-pressed", String(rowId === id));
    }
  }

  // انتخاب توسط کاربر: ظاهر را به‌روز می‌کند و به بیرون خبر می‌دهد
  function select(id) {
    showSelected(id);
    const friend = friends.find((item) => item.id === id) ?? null;
    onChange?.(friend);
  }

  function addSelectableRow(id, row) {
    // تیک انتخاب: با CSS و از روی aria-pressed نشان داده می‌شود
    const check = createIcon("check");
    check.classList.add("assignee-list__check");
    row.append(check);

    row.addEventListener("click", () => select(id));
    rows.set(id, row);
    list.append(row);
  }

  // «بدون واگذاری»
  const noneAvatar = createAvatar("assignee-list__avatar--none");
  noneAvatar.append(createIcon("person"));
  addSelectableRow(
    NO_ASSIGNEE,
    createRow({ avatar: noneAvatar, label: "بدون واگذاری" }),
  );

  // دوستان؛ آواتار: حرف اول نام
  for (const friend of friends) {
    const avatar = createAvatar("");
    avatar.textContent = Array.from(friend.name.trim())[0] ?? "";
    addSelectableRow(friend.id, createRow({ avatar, label: friend.name }));
  }

  // «دعوت از دوستان»: انتخابی نیست، یک اقدام است
  const inviteAvatar = createAvatar("assignee-list__avatar--invite");
  inviteAvatar.append(createIcon("plus"));
  const inviteRow = createRow({
    avatar: inviteAvatar,
    label: "دعوت از دوستان",
    className: "assignee-list__row--invite",
  });
  inviteRow.addEventListener("click", () => onInvite?.());
  list.append(inviteRow);

  showSelected(NO_ASSIGNEE); // شروع: بدون واگذاری (بدون خبر دادن به بیرون)
  return list;
}
