// Facebook: Friends-only feed, no Reels, no ads, no suggestions.
//
// Facebook's markup is obfuscated and changes often, so everything here keys on
// things that are stable for people using screen readers and links: roles,
// aria labels, hrefs and visible text. If something starts slipping through,
// this file is the place to adjust.
(function () {
  const HIDDEN = "data-qf-hidden";
  const SEEN_LEN = "data-qf-len";
  const FRIENDS_FEED = "/?filter=friends&sk=h_chr";

  // Top-level feed posts. Comments are also role=article, so only feed children are used.
  const UNIT_SELECTOR = [
    'div[role="feed"] > div',
    'div[data-pagelet^="FeedUnit"]',
    "div[aria-posinset]",
  ].join(",");

  const SUGGESTED_TEXT = [
    "Suggested for you",
    "People you may know",
    "Suggested groups",
    "Suggested pages",
    "Groups you might like",
    "Pages you might like",
    "Reels and short videos",
    "Follow to see more",
    "Join this group",
  ];

  let settings = Object.assign({}, QF.DEFAULTS);
  let lastHref = "";
  let scanQueued = false;

  // ---- Navigation: Reels pages and the home feed ------------------------------

  function isReelsPath(path) {
    return /^\/(reel|reels)(\/|$)/.test(path) || /^\/watch\/reels/.test(path) || /^\/stories\/.*reel/.test(path);
  }

  function isHomePath(url) {
    return (url.pathname === "/" || url.pathname === "/home.php") && !url.search.includes("filter=friends");
  }

  function handleNavigation() {
    if (location.href === lastHref) return;
    lastHref = location.href;
    const url = new URL(location.href);

    if (settings.fbBlockReels && isReelsPath(url.pathname)) {
      QF.showBlocked("reels");
      return;
    }
    // Only the plain home page; a link to a specific post or profile is left alone.
    // At most once a minute, in case Facebook ignores the Friends link and sends us back.
    const last = Number(sessionStorage.getItem("qf-redirect") || 0);
    if (settings.fbFriendsFeed && isHomePath(url) && !url.searchParams.has("story_fbid") && Date.now() - last > 60 * 1000) {
      sessionStorage.setItem("qf-redirect", String(Date.now()));
      location.replace(FRIENDS_FEED);
    }
  }

  // ---- Classifying feed posts --------------------------------------------------

  function hasButton(unit, labels) {
    for (const b of unit.querySelectorAll('[role="button"], button')) {
      const t = (b.innerText || "").trim();
      if (labels.includes(t)) return true;
    }
    return false;
  }

  function isSponsored(unit, visibleText) {
    if (unit.querySelector('a[href*="/ads/about"], a[href*="ads/about/?"], [aria-label="Sponsored"]')) return true;
    // The "Sponsored" label is often scrambled with hidden letters. innerText skips
    // hidden elements, so the visible text still reads "Sponsored".
    if (/(^|\n)\s*Sponsored\s*(\n|·|$)/.test(visibleText)) return true;
    // Some versions render the label through aria-labelledby.
    for (const a of unit.querySelectorAll("a[aria-labelledby]")) {
      const ref = document.getElementById(a.getAttribute("aria-labelledby"));
      if (ref && /Sponsored/.test(ref.textContent.replace(/\s+/g, ""))) return true;
    }
    return false;
  }

  function isReel(unit, visibleText) {
    if (unit.querySelector('a[href*="/reel/"], a[href*="/reels/"]')) return true;
    return /(^|\n)\s*Reels(\s|$)/.test(visibleText);
  }

  function isSuggested(unit, visibleText) {
    if (SUGGESTED_TEXT.some((t) => visibleText.includes(t))) return true;
    // Posts from people and pages you are not connected to carry Follow / Join buttons.
    return hasButton(unit, ["Follow", "Join", "Join group", "Add friend"]);
  }

  function isGroupPost(unit) {
    const header = unit.querySelector("h2, h3, h4, strong");
    return !!(header && header.querySelector('a[href*="/groups/"]'));
  }

  function classify(unit) {
    const visibleText = unit.innerText || "";
    if (settings.fbHideSponsored && isSponsored(unit, visibleText)) return "sponsored";
    if (settings.fbBlockReels && isReel(unit, visibleText)) return "reel";
    if (settings.fbHideSuggested && isSuggested(unit, visibleText)) return "suggested";
    if (settings.fbHideGroups && isGroupPost(unit)) return "group";
    return null;
  }

  // ---- Right column ads ("Sponsored" heading above Contacts) -------------------

  function hideRightRailAds() {
    if (!settings.fbHideSponsored) return;
    for (const rail of document.querySelectorAll('[role="complementary"], [data-pagelet="RightRail"]')) {
      for (const h of rail.querySelectorAll("h2, h3, h4, span")) {
        if (h.hasAttribute(HIDDEN) || (h.innerText || "").trim() !== "Sponsored") continue;
        // Climb to the largest block that holds this heading and no other heading.
        let block = h;
        while (block.parentElement && block.parentElement !== rail &&
               block.parentElement.querySelectorAll("h2, h3, h4").length <= 1) {
          block = block.parentElement;
        }
        block.setAttribute(HIDDEN, "sponsored");
      }
    }
  }

  // ---- Scanning -----------------------------------------------------------------

  function scan() {
    scanQueued = false;
    handleNavigation();

    for (const unit of document.querySelectorAll(UNIT_SELECTOR)) {
      if (unit.hasAttribute(HIDDEN)) continue;
      // Posts fill in after they are added; re-check only when their content changed.
      const len = String(unit.textContent.length);
      if (unit.getAttribute(SEEN_LEN) === len) continue;
      unit.setAttribute(SEEN_LEN, len);

      const reason = classify(unit);
      if (reason) unit.setAttribute(HIDDEN, reason);
    }
    hideRightRailAds();
  }

  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    setTimeout(() => requestAnimationFrame(scan), 150);
  }

  function applyClasses() {
    const root = document.documentElement;
    root.classList.toggle("qf-no-reels", !!settings.fbBlockReels);
  }

  function resetAndRescan() {
    for (const el of document.querySelectorAll(`[${HIDDEN}], [${SEEN_LEN}]`)) {
      el.removeAttribute(HIDDEN);
      el.removeAttribute(SEEN_LEN);
    }
    lastHref = "";
    applyClasses();
    queueScan();
  }

  // ---- Start ----------------------------------------------------------------------

  QF.load().then((s) => {
    settings = s;
    applyClasses();
    handleNavigation();
    new MutationObserver(queueScan).observe(document.documentElement, { childList: true, subtree: true });
    // Facebook navigates without page loads; catch URL changes the observer misses.
    setInterval(handleNavigation, 500);
    queueScan();
  });

  QF.onChange((s) => {
    settings = s;
    resetAndRescan();
  });
})();
