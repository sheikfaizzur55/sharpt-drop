// App behaviour around the chat: menu, attach sheet, picture viewer, jump to latest. Transfers stay in drop.js.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // Back on a sub page returns to where you came from, so the history does not pile up
  const back = $("back");
  if (back) back.addEventListener("click", (e) => {
    // Opened over the chat: closing that layer is the way back
    if (window.parent !== window) { e.preventDefault(); window.parent.history.back(); return; }
    if (document.referrer.startsWith(location.origin) && history.length > 1) { e.preventDefault(); history.back(); }
  });
  if (!$("chat")) return;

  const chat = $("chat"), list = $("list"), latest = $("latest"), viewer = $("viewer");

  // The avatar, uploaded photo, and name chosen on the Profile page
  const SAFE_PHOTO = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  function paintMe() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem("sharpt-profile")) || {}; } catch { /* no profile */ }
    const name = String(p.name || "").trim();
    const h1 = document.querySelector(".appbar .title h1");
    if (h1) h1.textContent = name || "Sharpt Buddy";
    const photo = typeof p.photo === "string" && SAFE_PHOTO.test(p.photo) ? p.photo : "";
    const avatar = window.SharptAvatars?.get(p.avatar);
    if (photo) {
      const img = document.createElement("img");
      img.className = "me-photo"; img.alt = ""; img.src = photo;
      $("me").replaceChildren(img);
    } else if (avatar) {
      $("me").innerHTML = avatar.svg;
    } else {
      $("me").textContent = (Array.from(name)[0] || "S").toUpperCase();
    }
  }

  // One layer open at a time. It takes a history entry, so the phone's Back button closes it
  let layer = null;
  const layers = {
    menu: { parts: [$("menu")], button: $("more") },
    sheet: { parts: [$("sheet"), $("scrim")], button: $("attach") },
    viewer: { parts: [viewer] },
    page: { parts: [$("page")] }
  };
  function hide() {
    if (!layer) return;
    const { parts, button } = layers[layer];
    parts.forEach((p) => p.classList.remove("open"));
    if (button) button.setAttribute("aria-expanded", "false");
    const was = layer;
    layer = null;
    if (was === "page") closedPage();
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
  // Manual refresh button + smart auto-refresh on return/reconnect (throttled)
  let lastRefresh = 0;
  function triggerRefresh(manual) {
    const now = Date.now();
    if (!manual && now - lastRefresh < 3000) return;
    lastRefresh = now;
    const rb = $("refreshBtn");
    if (rb) { rb.classList.remove("is-spinning"); void rb.offsetWidth; rb.classList.add("is-spinning"); setTimeout(() => rb.classList.remove("is-spinning"), 680); }
    const retry = $("retry");
    const offline = $("offline");
    if (manual && retry && offline && !offline.hidden) { try { retry.click(); } catch { /* ignore */ } }
    window.dispatchEvent(new CustomEvent("sharpt-manual-refresh", { detail: { manual: !!manual } }));
    if (manual) {
      const toast = $("toast");
      if (toast) {
        toast.textContent = "Refreshing…";
        toast.classList.add("open");
        clearTimeout(timer); timer = setTimeout(() => toast.classList.remove("open"), 1800);
      }
    }
  }
  const refreshBtn = $("refreshBtn");
  if (refreshBtn) refreshBtn.onclick = () => triggerRefresh(true);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") triggerRefresh(false); });
  window.addEventListener("online", () => triggerRefresh(false));
  $("attach").onclick = () => { if (layer === "sheet") close(); else open("sheet"); };
  $("scrim").onclick = close;
  $("viewerClose").onclick = close;
  viewer.onclick = (e) => { if (e.target === viewer) close(); };
  document.addEventListener("click", (e) => { if (layer === "menu" && !$("menu").contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && layer) { const b = layers[layer].button; close(); b?.focus(); } });
  $("menu").addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (link) { e.preventDefault(); openPage(link.getAttribute("href")); }
    else if (e.target.closest("button")) close();
  });
  // Profile, Settings and Help open over the chat: leaving the page would drop the connection
  let cleared = false;
  function openPage(href) {
    const frame = document.createElement("iframe");
    frame.title = "Sharpt Drop page"; frame.src = href;
    $("page").replaceChildren(frame);
    open("page");
  }
  function closedPage() {
    paintMe();
    if (cleared) { location.reload(); return; }
    setTimeout(() => { if (layer !== "page") $("page").replaceChildren(); }, 300);
  }
  $("me").addEventListener("click", (e) => { e.preventDefault(); openPage("profile.html"); });
  addEventListener("message", (e) => { if (e.origin === location.origin && e.data?.sharptCleared) cleared = true; });

  // Something arrived, or reached the computer: shown over whatever is open
  let timer = 0;
  addEventListener("sharpt-drop", (e) => {
    const { sharptDrop, kind, name } = e.detail, got = sharptDrop === "received";
    const toast = $("toast");
    toast.textContent = (got ? (kind === "file" ? "New file: " : "New message: ") : "Delivered: ") + name;
    toast.classList.add("open");
    clearTimeout(timer); timer = setTimeout(() => toast.classList.remove("open"), 4000);
    if (got) navigator.vibrate?.(60);
  });
  $("toast").onclick = () => { $("toast").classList.remove("open"); close(); setTimeout(() => toEnd(), 50); };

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
