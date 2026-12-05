(function () {
  const BOOLS = ["redditBlock", "fbFriendsFeed", "fbBlockReels", "fbHideSponsored", "fbHideSuggested", "fbHideGroups"];
  const TIMES = ["redditStart", "redditEnd"];
  const REDDIT_FIELDS = ["redditBlock", "redditStart", "redditEnd"];
  const $ = (id) => document.getElementById(id);
  let statusTimer;

  function render(s) {
    BOOLS.forEach((k) => ($(k).checked = !!s[k]));
    TIMES.forEach((k) => ($(k).value = s[k]));

    // While Reddit is blocked, its settings can't be loosened. That's the point.
    const locked = QF.redditBlockedNow(s);
    REDDIT_FIELDS.forEach((k) => ($(k).disabled = locked));
    $("lockNote").hidden = !locked;
  }

  function collect() {
    const v = {};
    BOOLS.forEach((k) => (v[k] = $(k).checked));
    TIMES.forEach((k) => (v[k] = $(k).value || QF.DEFAULTS[k]));
    return v;
  }

  async function onInput() {
    const current = await QF.load();
    const next = collect();
    if (QF.redditBlockedNow(current)) REDDIT_FIELDS.forEach((k) => (next[k] = current[k]));
    await QF.save(next);
    render(next);
    $("status").textContent = "Saved";
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => ($("status").textContent = ""), 1500);
  }

  document.addEventListener("change", onInput);
  QF.load().then(render);
  setInterval(() => QF.load().then(render), 30 * 1000);
})();
