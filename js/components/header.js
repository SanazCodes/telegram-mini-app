// header.js — سربرگ تب‌های اصلی: عنوان، تاریخ و سه دکمه
import { createIcon } from "./icon.js";

function createHeaderButton(iconName, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "app-header__btn";
  button.setAttribute("aria-label", label);
  button.append(createIcon(iconName));
  return button;
}

export function createHeader({ title, dateText }) {
  const header = document.createElement("header");
  header.className = "app-header";

  // سمت راست: عنوان و تاریخ
  const text = document.createElement("div");

  const heading = document.createElement("h1");
  heading.className = "app-header__title";
  heading.textContent = title; // textContent متن را فقط «متن» می‌گذارد، نه کد

  const date = document.createElement("p");
  date.className = "app-header__date";
  date.textContent = dateText;

  text.append(heading, date);

  // سمت چپ: سه دکمه (در RTL اولی در راست‌ترین جاست)
  const actions = document.createElement("div");
  actions.className = "app-header__actions";
  actions.append(
    createHeaderButton("moon-star", "تغییر پوسته"),
    createHeaderButton("mail", "ورودی‌ها"),
    createHeaderButton("settings", "تنظیمات"),
  );

  header.append(text, actions);
  return header;
}
