function normalizeUrl(url) {
  if (!url) return "";
  let cleanUrl = url.split('#')[0]; 
  if (cleanUrl.endsWith("/")) {
    cleanUrl = cleanUrl.slice(0, -1);
  }
  return cleanUrl;
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    const newUrl = normalizeUrl(changeInfo.url);

    if (newUrl.startsWith("chrome://") || newUrl.startsWith("about:") || newUrl.startsWith("edge://")) {
      return;
    }

    chrome.tabs.query({}, (tabs) => {
      const existingTab = tabs.find((t) => {
        return t.id !== tabId && normalizeUrl(t.url) === newUrl;
      });

      if (existingTab) {
        chrome.windows.update(existingTab.windowId, { focused: true });
        chrome.tabs.update(existingTab.id, { active: true });
        chrome.tabs.remove(tabId);
      }
    });
  }
});