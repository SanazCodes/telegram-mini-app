// today.js — صفحه «امروز»: سربرگ، پیشرفت، گروه‌ها و منوی پایین
import { createHeader } from "../components/header.js";
import { createBottomNav } from "../components/bottom-nav.js";
import { createGroupLabel } from "../components/group-label.js";
import { createNoteRow } from "../components/note-row.js";
import { createStateMessage } from "../components/state-message.js";
import { getNotes, loadNotes, toggleNoteDone } from "../data/notes.js";
import { getTodayView } from "../logic/today.js";
import { formatFaNumber, formatTodayFa } from "../utils/date-fa.js";

// نوار پیشرفت «n از m»
function createProgress() {
  const wrapper = document.createElement("div");
  wrapper.className = "today__progress";

  const bar = document.createElement("div");
  bar.className = "today__bar";
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-label", "پیشرفت امروز");
  bar.setAttribute("aria-valuemin", "0");

  const fill = document.createElement("i");
  bar.append(fill);

  const text = document.createElement("span");
  text.className = "today__progress-text";

  wrapper.append(bar, text);

  return {
    element: wrapper,
    update({ done, total }) {
      bar.setAttribute("aria-valuemax", String(total));
      bar.setAttribute("aria-valuenow", String(done));
      fill.style.width = total > 0 ? `${(done / total) * 100}%` : "0%";
      text.textContent = `${formatFaNumber(done)} از ${formatFaNumber(total)}`;
    },
  };
}

// حالت بارگذاری: چهار کارت خاکستری کم‌رنگ + متن پنهان برای صفحه‌خوان
function createLoadingState() {
  const box = document.createElement("div");
  box.className = "today__skeleton";

  const status = document.createElement("p");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  status.textContent = "در حال بارگذاری…";
  box.append(status);

  for (let i = 0; i < 4; i++) {
    const row = document.createElement("div");
    row.className = "today__skeleton-row";
    box.append(row);
  }
  return box;
}

// onAdd: لمس دکمه «+» منوی پایین
export function createTodayPage({ onAdd }) {
  const screen = document.createElement("div");
  screen.className = "screen";

  const content = document.createElement("main");
  content.className = "app-content today__content";

  // سربرگ داخل بخش اسکرول‌شونده است: با اسکرول، همراه محتوا بالا می‌رود (تصمیم طراح)
  const body = document.createElement("div");
  body.className = "today__body";
  content.append(
    createHeader({ title: "کارهای امروز", dateText: formatTodayFa() }),
    body,
  );

  // ---------- حالت‌ها: هر کدام کل بدنه را عوض می‌کند ----------
  function showLoading() {
    content.setAttribute("aria-busy", "true");
    body.replaceChildren(createLoadingState());
  }

  function showError() {
    content.setAttribute("aria-busy", "false");
    body.replaceChildren(
      createStateMessage({
        title: "نتوانستیم یادداشت‌ها را بارگذاری کنیم.",
        hint: "اتصال اینترنت را بررسی کن و دوباره تلاش کن.",
        tone: "neutral",
        alert: true,
        actionLabel: "تلاش دوباره",
        onAction: load,
      }),
    );
  }

  function showNotes() {
    content.setAttribute("aria-busy", "false");
    const view = getTodayView(getNotes());

    if (view.progress.total === 0) {
      // حالت خالی (در بوم نیست؛ متن‌ها از مشخصات)
      body.replaceChildren(
        createStateMessage({
          title: "امروز کاری نداری!",
          hint: "برای امروز چه برنامه‌ای داری؟",
        }),
      );
      return;
    }

    const progress = createProgress();
    progress.update(view.progress);

    const list = document.createElement("div");
    list.className = "today__list";

    // ردیف‌ها را یک بار می‌سازیم؛ لمس تیک فقط ظاهر همان ردیف و شمارنده را به‌روز می‌کند
    const rows = new Map(); // شناسه یادداشت ← ردیفش

    function handleToggle(id) {
      const note = toggleNoteDone(id);
      if (!note) return;
      rows.get(id).setDone(note.isDone);
      progress.update(getTodayView(getNotes()).progress);
    }

    // withTimeline: خط زمانی نقطه‌دار برای ردیف‌های «طبق ساعت»
    function addGroup({ text, urgent, notes, showTime, withTimeline }) {
      if (notes.length === 0) return; // گروه خالی نشان داده نمی‌شود
      list.append(createGroupLabel({ text, urgent }));

      notes.forEach((note, index) => {
        const timeline = withTimeline
          ? { up: index > 0, down: index < notes.length - 1 }
          : null;
        const row = createNoteRow({
          note,
          showTime,
          timeline,
          onToggle: handleToggle,
        });
        rows.set(note.id, row);
        list.append(row.element);
      });
    }

    addGroup({
      text: "فوری",
      urgent: true,
      notes: view.urgent,
      showTime: true,
      withTimeline: false,
    });
    addGroup({
      text: "طبق ساعت",
      urgent: false,
      notes: view.timed,
      showTime: true,
      withTimeline: true,
    });
    addGroup({
      text: "هر وقت شد",
      urgent: false,
      notes: view.anytime,
      showTime: false,
      withTimeline: false,
    });

    body.replaceChildren(progress.element, list);
  }

  // خواندن یادداشت‌ها: اول بارگذاری، بعد فهرست یا خطا
  async function load() {
    showLoading();
    try {
      await loadNotes();
      showNotes();
    } catch {
      showError();
    }
  }

  load();

  screen.append(content, createBottomNav({ active: "today", onAdd }));
  return screen;
}
