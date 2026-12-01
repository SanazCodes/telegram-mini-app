// category-picker.js — باکس دسته: چیپ‌های تک‌انتخابی + «+ دسته جدید»

import { createIcon } from "./icon.js";
import { createChip, setChipSelected } from "./chip.js";

// categories: فهرست {id, name}؛ onChange(idیاnull) با هر انتخاب؛ onCreate با لمس «+ دسته جدید»
export function createCategoryPicker({ categories, onChange, onCreate }) {
  const box = document.createElement("section");
  box.className = "card category-picker";

  const header = document.createElement("div");
  header.className = "box-header box-header--compact";

  const icon = createIcon("tag");
  icon.classList.add("box-header__icon");

  const title = document.createElement("span");
  title.className = "box-header__title";
  title.textContent = "دسته";

  header.append(icon, title);

  const row = document.createElement("div");
  row.className = "category-picker__chips";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "دسته");

  let selectedId = null;
  const chips = new Map(); // شناسه دسته ← چیپش

  function select(id) {
    // لمس دوباره‌ی دسته انتخاب‌شده، آن را برمی‌دارد (دسته اختیاری است)
    selectedId = selectedId === id ? null : id;
    for (const [categoryId, chip] of chips) {
      setChipSelected(chip, categoryId === selectedId);
    }
    onChange?.(selectedId);
  }

  for (const category of categories) {
    const chip = createChip({
      label: category.name,
      onClick: () => select(category.id),
    });
    setChipSelected(chip, false);
    chips.set(category.id, chip);
    row.append(chip);
  }

  row.append(
    createChip({
      label: "+ دسته جدید",
      dashed: true,
      onClick: () => onCreate?.(),
    }),
  );

  box.append(header, row);
  return box;
}
