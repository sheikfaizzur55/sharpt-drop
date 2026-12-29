// App behaviour around the chat: menu, attach sheet, picture viewer, jump to latest. Transfers stay in drop.js.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // Back on a sub page returns to where you came from, so the history does not pile up
  const back = $("back");
  if (back) back.addEventListener("click", (e) => {
    if (document.referrer.startsWith(location.origin) && history.length > 1) { e.preventDefault(); history.back(); }
  });
  if (!$("chat")) return;

  const chat = $("chat"), list = $("list"), latest = $("latest"), viewer = $("viewer");

  // The avatar chosen on the Profile page
  function paintMe() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem("sharpt-profile")) || {}; } catch { /* no profile */ }
    const avatar = window.SharptAvatars?.get(p.avatar);
    if (avatar) $("me").innerHTML = avatar.svg;
    else $("me").textContent = (Array.from(String(p.name || ""))[0] || "S").toUpperCase();
  }

  // One layer open at a time. It takes a history entry, so the phone's Back button closes it
  let layer = null;
  const layers = {
    menu: { parts: [$("menu")], button: $("more") },
    sheet: { parts: [$("sheet"), $("scrim")], button: $("attach") },
    viewer: { parts: [viewer] }
  };
  function hide() {
    if (!layer) return;
    const { parts, button } = layers[layer];
    parts.forEach((p) => p.classList.remove("open"));
    if (button) button.setAttribute("aria-expanded", "false");
    layer = null;
  }
  function open(name) {
    const had = layer;
    hide();
    layer = name;
    const { parts, button } = layers[name];
    parts.forEach((p) => p.classList.add("open"));
    if (button) button.setAttribute("aria-expanded", "true");
    if (!had) history.pushState({ layer: true }, "");
  }
  const close = () => { if (!layer) return; hide(); if (history.state?.layer) history.back(); };
  addEventListener("popstate", hide);
  addEventListener("pageshow", () => { hide(); paintMe(); });

  $("more").onclick = (e) => { e.stopPropagation(); if (layer === "menu") close(); else open("menu"); };
  $("attach").onclick = () => { if (layer === "sheet") close(); else open("sheet"); };
  $("scrim").onclick = close;
  $("viewerClose").onclick = close;
  viewer.onclick = (e) => { if (e.target === viewer) close(); };
  document.addEventListener("click", (e) => { if (layer === "menu" && !$("menu").contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && layer) { const b = layers[layer].button; close(); b?.focus(); } });
  $("menu").addEventListener("click", (e) => {
    const link = e.target.closest("a");
    // replace, so the menu's history entry becomes the new page and Back returns to the chat
    if (link) { e.preventDefault(); hide(); if (history.state?.layer) location.replace(link.href); else location.assign(link.href); }
    else if (e.target.closest("button")) close();
  });
  // A choice in the sheet closes it; the file picker still reports back
  $("sheet").addEventListener("click", (e) => { if (e.target.closest("input, #paste")) setTimeout(close, 0); });

  list.addEventListener("click", (e) => {
    const picture = e.target.closest("img");
    if (!picture) return;
    const big = viewer.querySelector("img");
    big.src = picture.src; big.alt = picture.alt;
    open("viewer");
  });

  // Stay on the newest message unless the reader has scrolled up
  let stick = true;
  const toEnd = (smooth) => chat.scrollTo({ top: chat.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  chat.addEventListener("scroll", () => {
    const away = chat.scrollHeight - chat.scrollTop - chat.clientHeight;
    stick = away < 80;
    latest.classList.toggle("open", away > 240);
  }, { passive: true });
  latest.onclick = () => toEnd(!matchMedia("(prefers-reduced-motion: reduce)").matches);
  // Pictures gain their height after they are listed, and the keyboard shrinks the list
  list.addEventListener("load", () => { if (stick) toEnd(); }, true);
  new ResizeObserver(() => { if (stick) toEnd(); }).observe(chat);

  // Only messages that arrive now slide in; the saved history is simply there
  let live = false;
  setTimeout(() => { live = true; }, 900);
  new MutationObserver((changes) => {
    if (!live) return;
    for (const c of changes) for (const node of c.addedNodes) if (node.classList?.contains("msg")) node.classList.add("new");
  }).observe(list, { childList: true });

  paintMe();
})();
