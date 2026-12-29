// What this phone calls itself, e.g. "Samsung SM-S918B". A web page can't read the name its owner gave it, only the model.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DropDevice = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // Names come from the other side: one short line, no control or text-direction characters
  const clean = (name) => (typeof name === "string" ? name.replace(/[\p{C}\s]+/gu, " ").trim().slice(0, 40) : "");

  function brand(model) {
    if (/^(SM|GT)-/i.test(model)) return "Samsung " + model;
    if (/^Pixel\b/i.test(model)) return "Google " + model;
    if (/^RMX\d/i.test(model)) return "realme " + model;
    return model;
  }

  async function name(nav) {
    const ua = nav.userAgent || "";
    if (/iPhone/.test(ua)) return "iPhone"; // Apple shares no model
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1)) return "iPad";
    let model = "";
    try { model = clean((await nav.userAgentData.getHighEntropyValues(["model"])).model); } catch { /* not a Chromium browser */ }
    // Browsers without that request may still have the model here; "K" is the stand-in Chrome uses for every phone
    if (!model) model = clean(/Android [\d.]+; ([^;)]+?)(?: Build\/[^;)]*)?[;)]/.exec(ua)?.[1]);
    if (/^(K|Mobile|Tablet|wv)$|^rv:/.test(model)) model = "";
    return model ? brand(model) : /Android/.test(ua) ? "Android phone" : "";
  }

  return { name, clean };
});
