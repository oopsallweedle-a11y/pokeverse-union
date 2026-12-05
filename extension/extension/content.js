(() => {
  // Read only information visible on the currently open public listing page.
  function readVisibleListing() {
    const visibleText = document.body?.innerText || "";

    return {
      title: document.title || "",
      url: window.location.href,
      description:
        document.querySelector('meta[name="description"]')?.content || "",
      visibleText: visibleText.slice(0, 12000)
    };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "POKEVERSE_READ_LISTING") {
      sendResponse(readVisibleListing());
    }
  });
})();
