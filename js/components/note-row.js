// note-row.js — ردیف یادداشت در صفحه امروز (در بوم: rw)
// از راست: ستون ساعت | ستون خط زمانی | کارت (دایره تیک، عنوان، آدمک سبز، منوی سه‌نقطه)

import { createIcon } from "./icon.js";
import { formatFaTime } from "../utils/date-fa.js";
import { CURRENT_USER_ID } from "../data/notes.js";

// آدمک سبز: یادداشت را فرد دعوت‌شده ساخته یا به او واگذار شده (فعلاً هر دو یک نشانه‌اند)
function showsPersonBadge(note) {
  return note.createdById !== CURRENT_USER_ID || note.assigneeId !== null;
}

// timeline: null (ستون خالی) یا { up, down } (نقطه + خط‌چین به ردیف بالا و/یا پایین)
// onToggle(id): با لمس دایره تیک؛ خود ردیف فقط ظاهر را عوض می‌کند (setDone)
export function createNoteRow({ note, showTime, timeline, onToggle }) {
  const row = document.createElement("div");
  row.className = "note-row";

  // ---------- ستون ساعت ----------
  const time = document.createElement("span");
  time.className = "note-row__time";
  if (showTime && note.dueTime !== null)
    time.textContent = formatFaTime(note.dueTime);

  // ---------- ستون خط زمانی ----------
  const line = document.createElement("span");
  line.className = "note-row__timeline";
  if (timeline) {
    const dot = document.createElement("i");
    line.append(dot);
    if (timeline.up) line.append(createLineSegment("up"));
    if (timeline.down) line.append(createLineSegment("down"));
  }

  // ---------- کارت ----------
  const card = document.createElement("div");
  card.className = "note-row__card";
  if (note.isUrgent) card.classList.add("is-urgent");

  const check = document.createElement("button");
  check.type = "button";
  check.className = "note-row__check";
  check.setAttribute("aria-label", `انجام شد: «${note.title}»`);
  check.append(createIcon("check")); // فقط وقتی تیک خورده باشد دیده می‌شود (CSS)
  check.addEventListener("click", () => onToggle?.(note.id));

  const name = document.createElement("span");
  name.className = "note-row__name";

  const title = document.createElement("span");
  title.className = "note-row__title";
  title.textContent = note.title; // textContent: متن کاربر فقط «متن» است
  name.append(title);

  if (showsPersonBadge(note)) {
    const person = createIcon("person");
    person.classList.add("note-row__person");
    person.setAttribute("role", "img");
    person.removeAttribute("aria-hidden");
    person.setAttribute("aria-label", "ساخته‌شده توسط فرد دعوت‌شده");
    name.append(person);
  }

  if (note.isUrgent) {
    // نشانه فوری فقط با رنگ نیست: برای صفحه‌خوان‌ها متن «فوری» هم هست
    const urgentText = document.createElement("span");
    urgentText.className = "visually-hidden";
    urgentText.textContent = "فوری";
    name.append(urgentText);
  }

  const menu = document.createElement("button");
  menu.type = "button";
  menu.className = "note-row__menu";
  menu.setAttribute("aria-label", "گزینه‌های یادداشت");
  menu.append(createIcon("dots"));
  // منوی سه‌نقطه (ویرایش و حذف) بعد از طراحی پنجره تأیید حذف ساخته می‌شود.

  card.append(check, name, menu);
  row.append(time, line, card);

  // ظاهر تیک‌خورده یا نه؛ aria-pressed هم وضعیت را به صفحه‌خوان‌ها می‌گوید
  function setDone(isDone) {
    card.classList.toggle("is-done", isDone);
    check.setAttribute("aria-pressed", String(isDone));
  }
  setDone(note.isDone);

  return { element: row, setDone };
}

function createLineSegment(direction) {
  const segment = document.createElement("b");
  segment.className = `note-row__line note-row__line--${direction}`;
  return segment;
}
