// ==UserScript==
// @name         Quiet Feed: Facebook friends only
// @description  No Reels, no ads, no suggestions. Just friends.
// @version      1.0.0
// @match        *://*.facebook.com/*
// @run-at       document-start
// @inject-into  content
// @noframes
// ==/UserScript==

(function () {
  // ---- Settings: true = on, false = off ----
  const FRIENDS_FEED = true; // open the Friends feed instead of Home
  const BLOCK_REELS = true;
  const HIDE_SPONSORED = true;
  const HIDE_SUGGESTED = true; // "Suggested for you", "People you may know", Follow/Join posts
  const HIDE_GROUPS = false; // also hide posts from groups you're in
  // -------------------------------------------

  const HIDDEN = "data-qf-hidden";

  // Labels that mark a post you didn't ask for. Matched against short bits of visible text.
  const MARKERS = [];
  if (HIDE_SPONSORED) MARKERS.push(/^Sponsored$/);
  if (BLOCK_REELS) MARKERS.push(/^Reels$/, /^Reels and short videos$/);
  if (HIDE_SUGGESTED) MARKERS.push(
    /^Suggested for you$/, /^People you may know$/, /^Suggested (groups|pages)$/,
    /^(Groups|Pages) you might like$/, /^Follow$/, /^Join$/, /^Join group$/, /^Add friend$/
  );

  // ---- Style: hide flagged posts and Reels entry points ----
  const css = `
    [${HIDDEN}] { display: none !important; }
    ${BLOCK_REELS ? 'a[href*="/reel/"], a[href*="/reels/"], a[aria-label="Reels"] { display: none !important; }' : ""}
  `;
  function addStyle() {
    const parent = document.head || document.documentElement;
    if (!parent) return void setTimeout(addStyle, 10);
    const s = document.createElement("style");
    s.textContent = css;
    parent.appendChild(s);
  }
  addStyle();

  // ---- Pages: Reels blocked, Home goes to the Friends feed ----
  let lastHref = "";
  function onNavigate() {
    if (location.href === lastHref) return;
    lastHref = location.href;
    const path = location.pathname;

    if (BLOCK_REELS && /^\/(reel|reels)(\/|$)|^\/watch\/reels/.test(path)) {
      window.stop();
      paintNoReels();
      return;
    }
    goFriendsFeed(path);
  }

  function paintNoReels() {
    if (!document.documentElement) document.appendChild(document.createElement("html"));
    if (document.getElementById("qf-reels")) return;
    document.documentElement.innerHTML = `
        <head><meta name="viewport" content="width=device-width, initial-scale=1"><title>No Reels</title>
        <style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0e1a;color:#e8e6f0;
        font:18px/1.5 -apple-system,system-ui,sans-serif;text-align:center}a{color:#f3e6b3}</style></head>
        <body><main id="qf-reels"><h1>No Reels</h1><p>You asked to skip these.</p>
        <p><a href="/?filter=friends&sk=h_chr">See what your friends posted</a></p></main></body>`;
    if (paintNoReels.watching) return;
    paintNoReels.watching = true;
    new MutationObserver(() => { if (!document.getElementById("qf-reels")) paintNoReels(); })
      .observe(document, { childList: true, subtree: true });
  }

  function goFriendsFeed(path) {
    const isHome = (path === "/" || path === "/home.php") && !location.search.includes("filter=friends");
    // Redirect at most once a minute, in case Facebook ignores the Friends link and sends us back.
    const last = Number(sessionStorage.getItem("qf-redirect") || 0);
    if (FRIENDS_FEED && isHome && Date.now() - last > 60 * 1000) {
      sessionStorage.setItem("qf-redirect", String(Date.now()));
      location.replace("/?filter=friends&sk=h_chr");
    }
  }

  // ---- Finding the post that holds a marker ----
  // Known post wrappers first; the mobile site changes often, so fall back to layout:
  // a post is the block that sits in a list next to other tall blocks.
  const KNOWN_POST = 'div[role="feed"] > div, [data-pagelet^="FeedUnit"], [aria-posinset], article, [data-tracking-duration-id]';

  function postFor(el) {
    const known = el.closest(KNOWN_POST);
    if (known) return known;
    let node = el;
    while (node.parentElement && node.parentElement !== document.body) {
      const parent = node.parentElement;
      const tall = Array.from(parent.children).filter((c) => c.offsetHeight > 150).length;
      if (tall >= 3 && node.offsetHeight > 80 && node.offsetHeight < window.innerHeight * 4) return node;
      node = parent;
    }
    return null;
  }

  function isMarker(el) {
    const t = el.textContent;
    if (!t || t.length > 40) return false;
    const visible = (el.innerText || "").trim();
    return MARKERS.some((re) => re.test(visible));
  }

  const NAV = '[role="navigation"], [role="banner"], [role="tablist"], nav, header';

  function flag(el, reason) {
    // In the top bar or tabs, hide just that tab, never the whole bar.
    if (el.closest(NAV)) {
      const tab = el.closest('a, [role="tab"], [role="button"]');
      if (tab) tab.setAttribute(HIDDEN, reason);
      return;
    }
    const post = postFor(el);
    if (post && !post.hasAttribute(HIDDEN)) post.setAttribute(HIDDEN, reason);
  }

  function scan(root) {
    if (!(root instanceof Element) || root.closest(`[${HIDDEN}]`)) return;

    if (HIDE_SPONSORED) {
      for (const a of root.querySelectorAll('a[href*="/ads/about"], [aria-label="Sponsored"]')) flag(a, "sponsored");
    }
    if (BLOCK_REELS) {
      for (const a of root.querySelectorAll('a[href*="/reel/"], a[href*="/reels/"]')) flag(a, "reel");
    }
    if (HIDE_GROUPS) {
      for (const a of root.querySelectorAll('h2 a[href*="/groups/"], h3 a[href*="/groups/"], h4 a[href*="/groups/"], strong a[href*="/groups/"]')) flag(a, "group");
    }
    if (MARKERS.length) {
      const candidates = root.querySelectorAll('span, a, h2, h3, h4, strong, [role="button"], button, header');
      for (const el of candidates) if (isMarker(el)) flag(el, "marker");
      if (isMarker(root)) flag(root, "marker");
    }
  }

  // Only re-check the parts of the page that changed.
  const pending = new Set();
  let queued = false;
  function flush() {
    queued = false;
    onNavigate();
    for (const el of pending) if (el.isConnected) scan(el);
    pending.clear();
  }
  function queue(el) {
    if (el && el.nodeType === 3) el = el.parentElement;
    if (!el) return;
    pending.add(el);
    if (!queued) { queued = true; setTimeout(flush, 200); }
  }

  onNavigate();
  new MutationObserver((records) => {
    for (const r of records) {
      queue(r.target);
      for (const n of r.addedNodes) queue(n);
    }
  }).observe(document, { childList: true, subtree: true, characterData: true });
  window.addEventListener("DOMContentLoaded", () => queue(document.body));
  setInterval(onNavigate, 500);
})();
