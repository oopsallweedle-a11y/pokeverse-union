
(() => {
  function pageText() {
    return document.body?.innerText || "";
  }

  function findCategory(text) {
    return text.split("\n")
      .map(line => line.trim())
      .find(line =>
        /^pokemon\s*go\s*[-–—]\s*stardust(?:\s+farming)?$/i.test(line)
      ) || "";
  }

  function getPlatform(text) {
    if (/\biOS\b/i.test(text)) return "iOS";
    if (/\bAndroid\b/i.test(text)) return "Android";
    return "Not detected";
  }

  function getAmount(text) {
    const lines = text.split("\n").map(x => x.trim());

    const labelIndex = lines.findIndex(line =>
      /desired amount of stardust/i.test(line)
    );

    if (labelIndex < 0) return null;

    for (const line of lines.slice(labelIndex + 1, labelIndex + 4)) {
      const match = line.match(
        /\b(\d+(?:[.,]\d+)?)\s*(million|m|thousand|k|billion|b)\b/i
      );

      if (!match) continue;

      const number = Number(match[1].replace(",", "."));
      const unit = match[2].toLowerCase();

      let millions = number;

      if (unit === "k" || unit === "thousand") millions /= 1000;
      if (unit === "b" || unit === "billion") millions *= 1000;

      return {
        original: match[0],
        amountInMillions: millions
      };
    }

    return null;
  }

  function readRequest() {
    const text = pageText();
    const categoryLabel = findCategory(text);

    if (!categoryLabel) return null;

    return {
      type: "Stardust",
      categoryLabel,
      url: location.href,
      platform: getPlatform(text),
      amount: getAmount(text),
      visibleText: text.slice(0, 6000)
    };
  }

  function readListing() {
    return {
      title: document.title,
      url: location.href,
      requests: [readRequest()].filter(Boolean)
    };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "POKEVERSE_READ_LISTING") {
      sendResponse(readListing());
    }
  });
})();
