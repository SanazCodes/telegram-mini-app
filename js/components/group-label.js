// group-label.js — عنوان گروه («فوری»، «طبق ساعت»، «هر وقت شد»)

import { createIcon } from "./icon.js";

// urgent: رنگ قرمز و آیکون آدمک دونده سمت راستِ متن
export function createGroupLabel({ text, urgent = false }) {
  const label = document.createElement("h2");
  label.className = "group-label";

  if (urgent) {
    label.classList.add("group-label--urgent");
    label.append(createIcon("urgent")); // اول می‌آید، پس در صفحه راست‌چین سمت راست متن است
  }

  label.append(document.createTextNode(text));
  return label;
}
