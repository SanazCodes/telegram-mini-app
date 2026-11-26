const telegramWebApp = window.Telegram?.WebApp;

if (telegramWebApp) {
  telegramWebApp.ready();

  console.log("Telegram Mini App SDK is available.");

  console.log("Platform:", telegramWebApp.platform);

  console.log("Init data received:", telegramWebApp.initData.length > 0);
} else {
  console.warn("Telegram Mini App SDK is not available.");
}
