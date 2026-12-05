// Reddit: blocked entirely during the night window (default 10 pm to 6 am).
(function () {
  // Hide the page until settings load, so nothing flashes on screen at night.
  const root = document.documentElement;
  root.style.setProperty("visibility", "hidden", "important");

  let settings = null;

  function check() {
    if (settings && QF.redditBlockedNow(settings)) {
      QF.showBlocked("reddit");
      return true;
    }
    return false;
  }

  QF.load().then((s) => {
    settings = s;
    if (!check()) root.style.removeProperty("visibility");
  });

  QF.onChange((s) => {
    settings = s;
    check();
  });

  // A tab left open from before 10 pm gets closed off when the window starts.
  setInterval(check, 30 * 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) check();
  });
})();
