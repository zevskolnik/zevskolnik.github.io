// ==UserScript==
// @name         Quiet Feed: Reddit at night
// @description  Closes Reddit from 10 PM to 6 AM.
// @version      1.0.0
// @match        *://*.reddit.com/*
// @match        *://reddit.com/*
// @run-at       document-start
// @inject-into  content
// @noframes
// ==/UserScript==

(function () {
  // ---- Settings: change the hours here ----
  const BLOCK_START = "22:00"; // 10 PM
  const BLOCK_END = "06:00"; // 6 AM (the next morning)
  // -----------------------------------------

  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

  function blockedNow() {
    const d = new Date();
    const n = d.getHours() * 60 + d.getMinutes();
    const s = toMin(BLOCK_START), e = toMin(BLOCK_END);
    if (s === e) return false;
    return s < e ? n >= s && n < e : n >= s || n < e;
  }

  function prettyTime(t) {
    const [h, m] = t.split(":").map(Number);
    const d = new Date(); d.setHours(h, m, 0, 0);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  let shown = false;
  function block() {
    if (shown) return;
    shown = true;
    window.stop();
    paint();
  }

  // Draw the night screen; keep it there if the page tries to put anything back.
  function paint() {
    if (!document.documentElement) document.appendChild(document.createElement("html"));
    if (document.getElementById("qf-night")) return;
    document.documentElement.innerHTML = `
      <head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Closed for the night</title>
      <style>
        html,body{margin:0;height:100%;background:#0b0e1a;color:#e8e6f0;font:18px/1.5 -apple-system,system-ui,sans-serif;text-align:center}
        body{display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#1d2440,#0b0e1a 70%)}
        main{padding:2rem;max-width:30rem}
        .moon{width:72px;height:72px;margin:0 auto 1.5rem;border-radius:50%;box-shadow:-18px 10px 0 0 #f3e6b3;transform:translateX(9px)}
        h1{font-size:1.8rem;margin:0 0 .5rem}p{color:#b9b6c8;margin:.4rem 0}
      </style></head>
      <body><main id="qf-night"><div class="moon"></div><h1>Reddit is closed for the night</h1>
      <p>It opens again at ${prettyTime(BLOCK_END)}. Go to bed.</p></main></body>`;
    if (paint.watching) return;
    paint.watching = true;
    new MutationObserver(() => { if (!document.getElementById("qf-night")) paint(); })
      .observe(document, { childList: true, subtree: true });
  }

  if (blockedNow()) block();

  // A tab left open from earlier closes off when the night starts.
  setInterval(() => { if (blockedNow()) block(); }, 30 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && blockedNow()) block(); });
})();
