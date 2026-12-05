
(() => {
  function getText(element) {
    return (element?.innerText || "").trim();
  }

  function findCategory(text) {
    const lines = text.split("\n").map(line => line.trim()).filter(Boolean);

    return lines.find(line =>
      /pokemon\s*go\s*\([^)]+\)|stardust\s*\([^)]+\)/i.test(line)
    ) || "";
  }

  function getPlatform(text) {
    if (/\biOS\b/i.test(text)) return "iOS";
    if (/\bAndroid\b/i.test(text)) return "Android";
    return "Not detected";
  }

  function getAmount(text) {
    const match = text.match(/\b(\d+(?:[.,]\d+)?)\s*([KMB])\b/i);

    if (!match) return null;

    const number = Number(match[1].replace(",", "."));
    const unit = match[2].toUpperCase();

    return {
      value: number,
      unit,
      amountInMillions:
        unit === "M" ? number :
        unit === "K" ? number / 1000 :
        unit === "B" ? number * 1000 : null,
      original: match[0]
    };
  }

  function getRequestDescription(text, category) {
    const match = text.match(
      /Request description\s*([\s\S]*?)(?:\nChat\b|\nCreate offer\b|\nOffers live feed\b)/i
    );

    if (match) return match[1].trim();

    const lines = text.split("\n").map(line => line.trim()).filter(Boolean);

    return lines.find(line =>
      line !== category &&
      !/^(iOS|Android|Chat|Mute|Request Details|Create offer)$/i.test(line) &&
      !/^\d+\s*(min|mins|minutes)\s*ago$/i.test(line) &&
      !/^(pokemon go|pokemon go accounts)$/i.test(line)
    ) || "";
  }

  function buildRequest(url, text) {
    const categoryLabel = findCategory(text);
    const categoryMatch = categoryLabel.match(/\(([^)]+)\)/);

    const isStardust = /stardust/i.test(categoryLabel);
    const isPokemonGo = /pokemon\s*go/i.test(categoryLabel);

    return {
      url,
      game: isPokemonGo ? "Pokémon GO" : isStardust ? "Stardust" : "Unknown",
      categoryLabel: categoryLabel || "Not detected",
      category: categoryMatch ? categoryMatch[1].trim() : "Not detected",
      platform: getPlatform(text),
      description: getRequestDescription(text, categoryLabel),
      amount: isStardust ? getAmount(text) : null,
      visibleText: text.slice(0, 5000)
    };
  }

  function readRequests() {
    const links = [
      ...document.querySelectorAll('a[href*="/boosting-request/"]')
    ];

    const requests = [];
    const seen = new Set();

    for (const link of links) {
      const url = new URL(link.href, location.href).href;

      if (seen.has(url)) continue;
      seen.add(url);

      let container = link;
      let cardText = "";

      for (let level = 0; level < 8 && container; level++) {
        const text = getText(container);

        if (
          text.length > 0 &&
          text.length < 5000 &&
          findCategory(text)
        ) {
          cardText = text;
          break;
        }

        container = container.parentElement;
      }

      if (cardText) {
        requests.push(buildRequest(url, cardText));
      }
    }

    // If this is an individual request page, read the page itself.
    if (
      requests.length === 0 &&
      location.pathname.includes("/boosting-request/")
    ) {
      requests.push(
        buildRequest(location.href, getText(document.body))
      );
    }

    return requests;
  }

  function readVisibleListing() {
    const visibleText = getText(document.body);

    return {
      title: document.title || "",
      url: location.href,
      description:
        document.querySelector('meta[name="description"]')?.content || "",
      requests: readRequests(),
      visibleText: visibleText.slice(0, 12000)
    };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "POKEVERSE_READ_LISTING") {
      sendResponse(readVisibleListing());
    }
  });
})();
