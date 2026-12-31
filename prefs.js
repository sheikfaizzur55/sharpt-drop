// The theme chosen on the Settings page, applied before the page is drawn. Kept in this browser only.
(function (root) {
  "use strict";
  const KEY = "sharpt-prefs";
  const light = matchMedia("(prefers-color-scheme: light)");
  const get = () => {
    try { const t = JSON.parse(localStorage.getItem(KEY)).theme; if (["dark", "light", "system"].includes(t)) return t; } catch { /* nothing saved, or storage refused */ }
    return "system";
  };
  let chosen = get();
  const apply = () => {
    const theme = chosen === "system" ? (light.matches ? "light" : "dark") : chosen;
    document.documentElement.dataset.theme = theme;
    const bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.content = theme === "light" ? "#dceafb" : "#1b2636";
  };
  light.addEventListener("change", apply);
  addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) { chosen = get(); apply(); } });
  apply();
  root.SharptPrefs = {
    get: () => chosen,
    // false means the browser refused to save, so the choice lasts only until the page closes
    set(theme) {
      chosen = theme; apply();
      try { localStorage.setItem(KEY, JSON.stringify({ theme })); return true; } catch { return false; }
    }
  };
})(window);
