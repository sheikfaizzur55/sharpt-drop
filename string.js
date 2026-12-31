// Home on the phone: the string, Due today and Read later, the same as Home in the side panel (extension/home-string.js).
// Everything is kept on the PC and nothing here is stored on the phone. Rules and drawings are copies of the extension's
// home-string-logic.js and home-string-art.js. Names and titles are only ever set with textContent.
window.SharptPhoneString = (host) => {
  "use strict";
  const L = window.SharptStringLogic, ART = window.SharptStringArt, client = host.client;
  if (!L || !ART) return null;
  const APPS = [["gmail", "Gmail", "https://mail.google.com/"], ["whatsapp", "WhatsApp", "https://web.whatsapp.com/"], ["calendar", "Calendar", "https://calendar.google.com/"], ["figma", "Figma", "https://www.figma.com/"], ["github", "GitHub", "https://github.com/"], ["youtube", "YouTube", "https://www.youtube.com/"]];
  const THINGS = [["shoes", "Shoes"], ["keys", "Keys"], ["charger", "Charger"], ["lunch", "Lunch"], ["laptop", "Laptop"], ["other", "Other"]];
  // WhatsApp Web is only for computers: on the phone the app itself opens
  const phoneUrl = (item) => (item.key === "whatsapp" ? "whatsapp://send" : item.url);

  let data = null; // what the PC sent last: { string, due, dueCount, read }
  let sel = "", note = null, fresh = ""; // the chosen item, what just happened ({ text, undo }), and the one that just arrived
  let form = null, ticked = null, readAt = 0, allDue = false, shown = "", acts = 0;
  let views = []; // the places it is drawn: on Home, and in the Today sheet over a chat
  let inSheet = false; // the Today sheet opened the form, so closing the form goes back to it

  // ---------- Small builders ----------
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const button = (cls, text, run, focus) => { const b = el("button", cls, text); b.type = "button"; if (focus) b.dataset.focus = focus; b.addEventListener("click", () => run(b)); return b; };
  const quiet = (text, run, label, focus) => { const b = button("hstr-quiet", text, run, focus); if (label) b.setAttribute("aria-label", label); return b; };
  const link = (text, url, label, run) => {
    const a = el("a", "hstr-quiet", text); a.href = url; a.setAttribute("aria-label", label);
    if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    if (run) a.addEventListener("click", run);
    return a;
  };
  function picture(key, name) {
    const s = el("span", "hstr-pic"); s.setAttribute("aria-hidden", "true");
    if (Object.prototype.hasOwnProperty.call(ART, key)) s.innerHTML = ART[key]; // fixed drawings
    else s.append(el("span", "tile hstr-letter", (Array.from(name || "?")[0] || "?").toUpperCase()));
    return s;
  }

  // ---------- The PC ----------
  function take(next) {
    if (!next || !next.string) return;
    data = Object.assign({}, next, { string: L.clean(next.string), due: next.due || [], read: next.read || [] });
    paint(); host.onChange();
  }
  async function refresh() {
    const was = acts;
    try { const next = await client.call("home_get", {}, 12000); if (acts === was) take(next); host.synced("home"); }
    catch (e) { host.failed("home", "Couldn't refresh your reminders", e, refresh); } // what is shown stays
  }
  async function change(act, more) {
    acts++;
    try { const next = await client.call("home_do", Object.assign({ act }, more), 12000); acts++; return next; }
    catch (e) { acts++; throw e; }
  }
  const failed = (e) => { host.toast((e && e.message) || "Couldn't reach Buddy on your PC."); paint("", true); };

  // ---------- The string ----------
  const gotIt = () => quiet("Got it", async () => { try { note = null; take(await change("known")); paint("add", true); } catch (e) { failed(e); } }, "Got it, hide the examples", "gotit");
  // What a small card is for, shown until it is known
  function example(c, x, line) { c.classList.add("is-example"); c.append(line, el("p", "hstr-hint", x.hint)); if (data.string.known.string) { const f = el("footer", "is-after"); f.append(gotIt()); c.append(f); } return c; }
  function stringCard(now) {
    const teach = !data.string.known.string && !data.string.items.length, list = teach ? L.EXAMPLES : L.today(data.string, now), card = el("section", "hstr-card" + (teach ? " is-example" : "")), head = el("div", "hstr-head"), words = el("div");
    card.setAttribute("aria-label", "Don\u2019t forget");
    words.append(el("h2", "", "Don\u2019t forget"), el("p", "", new Date(now).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })));
    head.append(words, ...(teach ? [el("span", "hstr-tag", "Example")] : []), quiet("Add", () => openForm(null), "Add to your string", "add"));

    const line = el("div", "hstr-line"), span = el("div", "hstr-span");
    span.style.width = list.length * 76 + 16 + "px"; // a full string slides sideways
    span.innerHTML = '<svg class="hstr-cord" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 16 100 2"/></svg>';
    if (list.length) {
      const row = el("div", "hstr-things");
      list.forEach((item, i) => {
        const t = (i + .5) / list.length, due = !teach && L.isDue(item, now);
        const b = button("hstr-thing" + (fresh === item.id ? " is-new" : ""), "", () => { if (teach) { openForm(null, item); return; } sel = item.id; note = null; paint("thing:" + item.id); }, "thing:" + item.id);
        if (teach) b.setAttribute("aria-label", "Example: " + item.name + ", " + L.timeLabel(item.time) + ". Add it to your string"); else b.setAttribute("aria-pressed", String(item.id === sel));
        b.style.paddingTop = Math.round(28 * t * (1 - t) + 1) + "px"; // follows the sag of the cord
        b.append(picture(item.key, item.name), el("b", "", item.name), el("small", due ? "is-due" : "", due ? "Due now" : L.timeLabel(item.time)));
        row.append(b);
      });
      span.append(row);
    } else span.append(el("p", "hstr-empty", data.string.items.length ? "Nothing left for today." : "Hang up an app to open or something to carry, so you see it when it\u2019s time."));
    line.append(span);
    card.append(head, line);

    const item = teach ? null : list.find((x) => x.id === sel);
    if (teach && !note) { const about = el("div", "hstr-about"); about.append(el("p", "", "See what to open or carry, when it\u2019s time. Tap one to make it yours."), gotIt()); card.append(about); }
    if (note || item) {
      const about = el("div", "hstr-about"), p = el("p", "", note ? note.text : L.timeLabel(item.time) + " \u00b7 " + L.repeatName(item.repeat));
      p.setAttribute("role", "status"); about.append(p);
      if (note) { if (note.undo) about.append(quiet("Undo", note.undo, "", "undo")); }
      else {
        if (item.kind === "app") about.append(link("Open", phoneUrl(item), "Open " + item.name));
        about.append(quiet("Edit", () => openForm(item), "Edit " + item.name), quiet("Done", () => finish(item), item.name + " is done"));
      }
      card.append(about);
    }
    return card;
  }
  const undoFor = (item) => async () => {
    try { const next = await change("back", { item }); sel = fresh = item.id; note = null; take(next); paint("thing:" + item.id, true); } catch (e) { failed(e); }
  };
  async function finish(item) {
    try {
      const next = await change("done", { id: item.id }); sel = "";
      note = { text: item.name + (item.repeat === "once" ? " is done." : " is done for today."), undo: undoFor(item) };
      take(next); paint("undo", true);
    } catch (e) { failed(e); }
  }

  // ---------- Library cards ----------
  function smallCard(title, right) { const c = el("section", "hstr-card hstr-small"), h = el("header"); c.setAttribute("aria-label", title); h.append(el("h2", "", title)); if (right) h.append(el("span", "", right)); c.append(h); return c; }
  function dueCard(now) {
    if (!data.string.known.due) {
      const l = el("div", "hstr-todo"), box = el("span", "hstr-box"), wrap = el("span"); box.setAttribute("aria-hidden", "true");
      wrap.append(el("span", "hstr-todo-t", L.EXAMPLE_DUE.title), el("small", "", L.timeLabel(L.EXAMPLE_DUE.time))); l.append(box, wrap);
      return example(smallCard("Due today", "Example"), L.EXAMPLE_DUE, l);
    }
    const c = smallCard("Due today"), open = data.due.filter((i) => !ticked || i.id !== ticked.id);
    // the one just ticked stays, crossed out, so it can be unticked
    const list = (ticked ? open.concat(ticked) : open).sort((a, b) => a.at - b.at), left = Math.max(open.length, (data.dueCount || 0) - (data.due.length - open.length));
    list.slice(0, allDue ? list.length : 2).forEach((item) => {
      const l = el("label", "hstr-todo"), box = el("input"), wrap = el("span"); box.type = "checkbox"; box.checked = !!ticked && item.id === ticked.id; box.dataset.focus = "due:" + item.id;
      box.addEventListener("change", async () => {
        const on = box.checked; box.disabled = true;
        try { const next = await change("tick", { id: item.id, on }); ticked = on ? item : null; take(next); paint("due:" + item.id, true); } catch (e) { failed(e); }
      });
      wrap.append(el("span", "hstr-todo-t", item.title), el("small", "", L.dueLabel(item.at, now)));
      l.append(box, wrap); c.append(l);
    });
    if (!list.length) c.append(el("p", "hstr-none", "Nothing due today."));
    if (list.length > 2) { const f = el("footer"); f.append(quiet(allDue ? "Show less" : "See all " + left, () => { allDue = !allDue; paint("all"); }, "", "all")); c.append(f); }
    return c;
  }
  function readCard() {
    if (!data.string.known.read) return example(smallCard("Read later", "Example"), L.EXAMPLE_READ, el("p", "hstr-title", L.EXAMPLE_READ.title));
    const list = data.read; readAt = list.length ? Math.min(readAt, list.length - 1) : 0;
    const item = list[readAt], c = smallCard("Read later", list.length > 1 ? readAt + 1 + " of " + list.length : "");
    if (!item) { c.append(el("p", "hstr-none", "No unopened links.")); return c; }
    const t = el("p", "hstr-title", item.title), f = el("footer"); t.setAttribute("aria-live", "polite");
    // Opens on this phone; the PC is told, so the link leaves the card on both
    f.append(link("Open", item.url, "Open " + item.title, () => { change("opened", { id: item.id }).then(take, () => {}); }));
    if (list.length > 1) {
      const steps = el("span", "hstr-steps");
      [["\u2039", -1, "Previous link"], ["\u203a", 1, "Next link"]].forEach(([sign, by, label]) => {
        const b = button("hstr-step", sign, () => { readAt = (readAt + by + list.length) % list.length; paint("step" + by); }, "step" + by); b.setAttribute("aria-label", label); steps.append(b);
      });
      f.append(steps);
    }
    c.append(t, f);
    return c;
  }

  // ---------- Add and edit, in the sheet from the bottom ----------
  function openForm(item, like) {
    inSheet = views.some((v) => v.isConnected && v.dataset.sheet);
    form = { input: item ? { ...item } : like ? { ...like, id: crypto.randomUUID() } : null, editing: item ? item.id : "", error: "", busy: false };
    note = null;
    drawForm();
  }
  const field = (id) => form.node && form.node.querySelector("#" + id);
  // What is typed so far survives a redraw
  function keep() { if (form.input && field("hsName")) Object.assign(form.input, { name: field("hsName").value, time: field("hsTime").value, repeat: field("hsRepeat").value }); }
  function closeForm() { form = null; if (inSheet) openToday(); else host.closeSheet(); }
  function pick(input, focus) {
    keep();
    const was = form.input || {};
    form.editing = input.id && data.string.items.some((i) => i.id === input.id) ? input.id : "";
    form.input = form.editing ? { ...input } : { ...input, id: crypto.randomUUID(), time: was.time && !was.from ? was.time : L.suggestTime(Date.now()), repeat: was.repeat && !was.from ? was.repeat : "weekdays" };
    form.error = "";
    drawForm(focus);
  }
  function option(input, focus, label) {
    const on = form.input && (form.editing ? form.editing === input.id : form.input.kind === input.kind && form.input.key === input.key);
    const b = button("hstr-opt", "", () => pick(input, focus), focus);
    b.setAttribute("aria-pressed", String(!!on));
    b.append(picture(input.key, input.name || "+"), el("span", "hstr-opt-name", label));
    return b;
  }
  function options(title, list) {
    const g = el("div", "hstr-opts"); g.setAttribute("role", "group"); g.setAttribute("aria-label", title); g.append(...list);
    return [el("h3", "", title), g];
  }
  function drawForm(focus) {
    const items = data.string.items, hung = new Set(items.map((i) => i.key)), box = el("div", "hstr hstr-form"), head = el("div", "r-sheet-head");
    const at = form.node && form.node.parentNode ? form.node.parentNode.scrollTop : 0;
    head.append(el("h3", "", form.editing ? "Change " + (items.find((i) => i.id === form.editing) || {}).name : "Add to your string"), button("r-btn is-sm", "Close", closeForm));
    box.append(head);
    if (items.length) box.append(...options("On your string", items.map((i) => option(i, "mine:" + i.id, i.name))));
    const apps = APPS.filter((a) => !hung.has(a[0])).map(([key, name, url]) => option({ kind: "app", key, name, url }, "app:" + key, name));
    const tab = host.pcTab();
    if (tab && /^https?:/i.test(tab.url || "") && !items.some((i) => i.url === tab.url)) apps.unshift(option({ kind: "app", key: "page", name: String(tab.title || "Page").slice(0, L.NAME), url: tab.url }, "app:page", "Page on PC"));
    if (apps.length) box.append(...options("Open an app", apps));
    box.append(...options("Carry something", THINGS.filter((t) => t[0] === "other" || !hung.has(t[0])).map(([key, name]) => option({ kind: "thing", key, name: key === "other" ? "" : name }, "thing:" + key, name))));

    const v = form.input;
    if (v) {
      const wrap = (id, text, node) => { const l = el("label", "hstr-field"); node.id = id; l.append(el("span", "", text), node); return l; };
      const name = el("input"); name.type = "text"; name.maxLength = L.NAME; name.value = v.name; name.autocomplete = "off"; name.enterKeyHint = "done";
      const time = el("input"); time.type = "time"; time.value = v.time;
      const repeat = el("select"); L.REPEATS.forEach(([id, text]) => { const o = el("option", "", text); o.value = id; o.selected = id === v.repeat; repeat.append(o); });
      const row = el("div", "hstr-when"); row.append(wrap("hsTime", "Time", time), wrap("hsRepeat", "Repeat", repeat));
      box.append(wrap("hsName", "Name", name), row);
      name.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); submit(); } });
    }
    if (form.error) { const p = el("p", "hstr-error", form.error); p.setAttribute("role", "alert"); box.append(p); }

    const show = el("div", "hstr-show"); show.setAttribute("role", "group"); show.setAttribute("aria-label", "Cards below the string");
    show.append(el("h3", "", "Cards below the string"));
    [["due", "Due today"], ["read", "Read later"]].forEach(([id, text]) => {
      const l = el("label", "hstr-tick"), c = el("input"); c.type = "checkbox"; c.checked = data.string.cards[id];
      c.addEventListener("change", () => change("card", { id, on: c.checked }).then(take, (e) => { c.checked = !c.checked; failed(e); }));
      l.append(c, el("span", "", text)); show.append(l);
    });
    const end = el("div", "hstr-end"), go = button("hstr-btn is-main", form.editing ? "Save" : "Hang it up", submit);
    go.disabled = !v || form.busy;
    if (form.editing) end.append(button("hstr-btn is-off", "Take off", takeOff));
    end.append(go);
    box.append(show, end);
    form.node = box;
    host.openSheet(box);
    if (!focus) return;
    if (box.parentNode) box.parentNode.scrollTop = at;
    const f = focus[0] === "#" ? box.querySelector(focus) : [...box.querySelectorAll("[data-focus]")].find((n) => n.dataset.focus === focus);
    if (!f) return;
    f.focus({ preventScroll: true });
    // the fields appear below the pictures: bring them into view the first time something is picked
    (focus[0] === "#" ? f : box.querySelector(".hstr-when") || f).scrollIntoView({ block: "nearest" });
  }
  async function takeOff() {
    const mine = form, it = data.string.items.find((i) => i.id === form.editing);
    if (!it) { closeForm(); return; }
    try {
      const next = await change("off", { id: it.id });
      sel = ""; note = { text: it.name + " is off the string.", undo: undoFor(it) }; take(next);
      if (form === mine) closeForm();
      paint("", true);
    } catch (e) { failed(e); }
  }
  async function submit() {
    if (!form || !form.input || form.busy) return;
    keep();
    const mine = form, now = Date.now(), check = L.hang(data.string, form.input, now); // the same rules as on the PC, so a mistake shows at once
    const stop = (text) => { form.busy = false; form.error = text; drawForm(/name/.test(text) ? "#hsName" : /time/.test(text) ? "#hsTime" : ""); };
    if (check.error) { stop(check.error); return; }
    form.busy = true;
    const go = form.node.querySelector(".is-main"); if (go) go.disabled = true;
    try {
      const next = await change("hang", { item: form.input }), item = next.item;
      if (L.showsOn(item, now)) { sel = fresh = item.id; note = null; }
      else { sel = ""; note = { text: item.name + " will be here " + L.whenLabel(next.at, now) + "." }; }
      take(next);
      if (form === mine) closeForm();
      paint("", true);
    } catch (e) { if (form === mine) stop((e && e.message) || "Couldn't reach Buddy on your PC."); else failed(e); }
  }

  // ---------- Paint ----------
  function parts(now) {
    const out = [stringCard(now)], cards = [];
    if (data.string.cards.due) cards.push(dueCard(now));
    if (data.string.cards.read) cards.push(readCard());
    if (cards.length) { const pair = el("div", "hstr-pair"); pair.append(...cards); out.push(pair); }
    return out;
  }
  function paint(focus, force) {
    if (!data) return;
    const now = Date.now(), list = L.today(data.string, now);
    if (!note && !list.some((i) => i.id === sel)) { const due = list.filter((i) => L.isDue(i, now)); sel = (due[due.length - 1] || list[0] || {}).id || ""; }
    views = views.filter((v) => v.isConnected || v.dataset.isNew);
    // Only a real change is drawn, so a background refresh never takes the place someone is at
    const key = JSON.stringify([data, sel, note && note.text, ticked, readAt, allDue, L.dayOf(now), list.map((i) => L.isDue(i, now)), data.due.map((i) => i.at <= now)]);
    if (key === shown && !focus && !force) return;
    shown = key;
    views.forEach((v) => draw(v, now, focus));
    fresh = "";
  }
  function draw(v, now, focus) {
    const old = v.querySelector(".hstr-line"), left = old ? old.scrollLeft : +v.dataset.left || 0;
    if (!focus && v.contains(document.activeElement)) focus = document.activeElement.dataset.focus;
    v.replaceChildren(...parts(now));
    const line = v.querySelector(".hstr-line"); if (line) { line.scrollLeft = left; line.addEventListener("scroll", () => { lastLeft = line.scrollLeft; }, { passive: true }); }
    const f = focus && [...v.querySelectorAll("[data-focus]")].find((n) => n.dataset.focus === focus);
    if (!f) return;
    f.focus({ preventScroll: true });
    if (line && f.classList.contains("hstr-thing")) line.scrollLeft = f.offsetLeft - (line.clientWidth - f.offsetWidth) / 2;
  }
  let lastLeft = 0; // Home is drawn again now and then; the string stays where it was slid to
  function view(sheet) {
    const v = el("div", "hstr"); if (sheet) v.dataset.sheet = "1";
    v.dataset.isNew = "1"; views.push(v);
    if (data) draw(v, Date.now());
    requestAnimationFrame(() => { delete v.dataset.isNew; const line = v.querySelector(".hstr-line"); if (line && lastLeft) line.scrollLeft = lastLeft; });
    return v;
  }
  function openToday() {
    const head = el("div", "r-sheet-head"); head.append(el("h3", "", "Today"), button("r-btn is-sm", "Close", host.closeSheet));
    host.openSheet(head, view(true));
    refresh();
  }

  setInterval(() => { // "Due now", midnight, and what was changed on the PC
    if (form && !(form.node && form.node.getClientRects().length)) form = null; // closed with the phone's Back button
    if (document.hidden || form || !views.some((v) => v.isConnected)) return;
    paint();
    if (client.isConnected()) refresh();
  }, 30000);
  const count = () => { if (!data) return 0; const now = Date.now(); return L.today(data.string, now).length + (data.string.cards.due ? data.dueCount || 0 : 0); };
  return { refresh, view, openToday, count, ready: () => !!data };
};
