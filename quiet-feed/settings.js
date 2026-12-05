// Shared settings and helpers, loaded by every content script and the options page.
var QF = (function () {
  const DEFAULTS = {
    redditBlock: true,
    redditStart: "22:00", // block starts
    redditEnd: "06:00", // block ends (next morning if earlier than start)
    fbFriendsFeed: true, // send the home page to the Friends-only feed
    fbBlockReels: true,
    fbHideSponsored: true,
    fbHideSuggested: true, // "Suggested for you", "People you may know", Follow/Join posts
    fbHideGroups: false, // also hide posts from groups you are in
  };

  function toMinutes(hhmm) {
    const [h, m] = String(hhmm).split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  // True when `now` falls inside the start-end window. Handles windows that cross midnight.
  function inWindow(start, end, now = new Date()) {
    const s = toMinutes(start);
    const e = toMinutes(end);
    const n = now.getHours() * 60 + now.getMinutes();
    if (s === e) return false;
    return s < e ? n >= s && n < e : n >= s || n < e;
  }

  function redditBlockedNow(settings, now) {
    return settings.redditBlock && inWindow(settings.redditStart, settings.redditEnd, now);
  }

  function load() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(DEFAULTS, (s) => resolve(Object.assign({}, DEFAULTS, s)));
    });
  }

  function save(values) {
    return new Promise((resolve) => chrome.storage.sync.set(values, resolve));
  }

  function onChange(fn) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync") load().then(fn);
    });
  }

  function showBlocked(reason) {
    const url = chrome.runtime.getURL("blocked.html") + "?reason=" + encodeURIComponent(reason);
    location.replace(url);
  }

  return { DEFAULTS, inWindow, redditBlockedNow, load, save, onChange, showBlocked };
})();
