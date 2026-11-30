// هرچه به SDK تلگرام مربوط است فقط در این فایل می‌آید.

export function initTelegram() {
  const telegramWebApp = window.Telegram?.WebApp;

  if (!telegramWebApp) {
    console.warn("Telegram Mini App SDK is not available.");
    return;
  }

  telegramWebApp.ready();

  console.log("Telegram Mini App SDK is available.");
  console.log("Platform:", telegramWebApp.platform);
  console.log("Init data received:", telegramWebApp.initData.length > 0);
}
