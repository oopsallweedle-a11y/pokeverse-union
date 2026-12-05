
(() => {
  function getText(element) {
    return (element?.innerText || "").trim();
  }

  function findStardustCategory(text) {
    const lines = text.split("\n").map(x => x.trim()).filter(Boolean);

    return lines.find(line =>
      /^(?:pokemon\s*go\s*(?:-|–|—|\()\s*stardust(?:\s*\))?|stardust(?:\s*[-(].*)?)$/i.test(line)
    ) || "";
  }

  function getPlatform(text) {
    if (/\biOS\b/i.test(text)) return "iOS";
    if (/\bAndroid\b/i.test(text)) return "Android";
    return "Not detected";
  }

  function getDescription(text) {
    const match = text.match(
      /Request description\s*([\s\S]*?)(?:\nChat\b|\nCreate offer\b|\nOffers live feed\b)/i
    );

    return match ? match[1].trim() : "";
  }

  function getAmount(description) {
    const match = description.match(
      /\b(\d+(?:[.,]\d+)?)\s*(million|m|thousand|k|billion|b)\b/i
    );

    if (!match) return null;

    const number = Number(match[1].replace(",", "."));
    const unit = match[2].toLowerCase();

    let amountInMillions;

    if (unit === "m" || unit === "million") amountInMillions = number;
    else if (unit === "k" || unit === "thousand") amountInMillions = number / 1000;
    else if (unit === "b" || unit === "billion") amountInMillions = number * 1000;

    return {
      original: match[0],
      amountInMillions
    };
  }

  function buildRequest(url, text) {
    const categoryLabel = findStardustCategory(text);
    if (!categoryLabel) return null;

    const description = getDescription(text);

    return {
      type: "Stardust",
      categoryLabel,
      url,
      platform: getPlatform(text),
      description,
      amount: getAmount(description),
      visibleText: text.slice(0, 4000)
    };
  }

  function readRequests() {
    const links = [...document.querySelectorAll('a[href*="/boosting-request/"]')];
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

        if (text && text.length < 5000 && findStardustCategory(text)) {
          cardText = text;
          break;
        }

        container = container.parentElement;
      }

      if (cardText) {
        const request = buildRequest(url, cardText);
        if (request) requests.push(request);
      }
    }

    if (
      requests.length === 0 &&
      location.pathname.includes("/boosting-request/")
    ) {
      const request = buildRequest(location.href, getText(document.body));
      if (request) requests.push(request);
    }

    return requests;
  }

  function readVisibleListing() {
    return {
      title: document.title || "",
      url: location.href,
      requests: readRequests()
    };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "POKEVERSE_READ_LISTING") {
      sendResponse(readVisibleListing());
    }
  });
})();
