// Plays the opening animation once per app launch. A tap skips it; reloads and reduced motion never see it.
(() => {
  "use strict";
  const splash = document.getElementById("splash");
  if (!splash) return;
  let seen = false;
  try { seen = !!sessionStorage.getItem("sharpt-splash"); sessionStorage.setItem("sharpt-splash", "1"); } catch { /* storage refused: just play it */ }
  if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) { splash.remove(); return; }
  // The phone's status bar matches while it plays
  const bar = document.querySelector('meta[name="theme-color"]'), normal = bar?.content;
  if (bar) bar.content = "#5a5ee6";
  const restore = () => { if (bar && bar.content === "#5a5ee6") bar.content = normal; };
  const end = () => { restore(); splash.remove(); };
  splash.addEventListener("click", end);
  setTimeout(restore, 1750);
  // A timer, not animationend, so the app can never stay covered
  setTimeout(end, 2100);
})();
