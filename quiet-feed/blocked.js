(function () {
  const reason = new URLSearchParams(location.search).get("reason");
  const title = document.getElementById("title");
  const message = document.getElementById("message");
  const action = document.getElementById("action");

  function fmt(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  if (reason === "reddit") {
    QF.load().then((s) => {
      title.textContent = "Reddit is closed for the night";
      message.textContent = `It opens again at ${fmt(s.redditEnd)}. Go to bed.`;
      // If the window has ended (say the tab sat here overnight), offer the way back.
      setInterval(() => {
        if (!QF.redditBlockedNow(s)) {
          action.innerHTML = '<a href="https://www.reddit.com/">Morning. Reddit is open again.</a>';
        }
      }, 30 * 1000);
    });
  } else if (reason === "reels") {
    title.textContent = "No Reels";
    message.textContent = "You asked to skip these.";
    action.innerHTML = '<a href="https://www.facebook.com/?filter=friends&sk=h_chr">See what your friends posted</a>';
  }
})();
