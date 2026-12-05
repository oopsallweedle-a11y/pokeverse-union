
document.getElementById("read").addEventListener("click", async () => {
  const result = document.getElementById("result");
  result.textContent = "Reading visible listing...";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.url || !tab.url.startsWith("https://www.eldorado.gg/")) {
      result.textContent = "Open an Eldorado listing page first.";
      return;
    }

    chrome.tabs.sendMessage(
      tab.id,
      { type: "POKEVERSE_READ_LISTING" },
      (data) => {
        if (chrome.runtime.lastError) {
          result.textContent =
            "Could not connect. Reload the Eldorado page and try again.";
          return;
        }

        if (!data) {
          result.textContent = "No listing information was received.";
          return;
        }

        result.textContent = JSON.stringify(data, null, 2);
      }
    );
  } catch (error) {
    result.textContent = "Error: " + error.message;
  }
});
