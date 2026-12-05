
const DASHBOARD_ORIGIN = "https://oopsallweedle-a11y.github.io";

chrome.runtime.onMessageExternal.addListener(
  (message, sender, sendResponse) => {
    if (sender.origin !== DASHBOARD_ORIGIN) {
      sendResponse({ ok: false, error: "Untrusted dashboard" });
      return;
    }

    if (message?.type === "POKEVERSE_SAVE_BOOSTING") {
      chrome.storage.local.set(
        { boostingSettings: message.settings },
        () => {
          if (chrome.runtime.lastError) {
            sendResponse({
              ok: false,
              error: chrome.runtime.lastError.message
            });
            return;
          }

          sendResponse({ ok: true });
        }
      );

      return true;
    }

    if (message?.type === "POKEVERSE_GET_BOOSTING") {
      chrome.storage.local.get("boostingSettings", (data) => {
        sendResponse({
          ok: true,
          settings: data.boostingSettings || null
        });
      });

      return true;
    }
  }
);
