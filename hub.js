// Home on the phone: what waits for an OK, and the goals, from Buddy Hub on the PC (extension/hub-remote.js).
// Everything is kept on the PC and nothing here is stored on the phone. The phone can only approve or deny a waiting item,
// and pause or resume a goal. All words from the PC are only ever set with textContent.
window.BuddyPhoneHub = (host) => {
  "use strict";
  const client = host.client;
  let data = null; // what the PC sent last: { pending, approvals, goals }
  let views = [], shown = "", acts = 0, allWaiting = false, allGoals = false;
  const open = new Set(), busy = new Set(); // drafts shown in full, and items being changed

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const button = (cls, text, focus, label, run) => {
    const b = el("button", cls, text); b.type = "button"; b.dataset.focus = focus;
    if (label) b.setAttribute("aria-label", label);
    b.addEventListener("click", run); return b;
  };

  function take(next) {
    if (!next || !Array.isArray(next.approvals) || !Array.isArray(next.goals)) return;
    data = next; paint(); host.onChange();
  }
  async function refresh() {
    const was = acts;
    try { const next = await client.call("hub_get", {}, 12000); if (acts === was) take(next); }
    catch { /* an older Buddy on the PC doesn't have it, or it is asleep: keep what is shown */ }
  }
  async function change(id, op, payload, done, focus) {
    if (busy.has(id)) return;
    busy.add(id); acts++; paint("", true);
    try { const next = await client.call(op, payload, 12000); busy.delete(id); take(next); host.toast(done); }
    catch (e) { host.toast((e && e.message) || "Couldn't reach Buddy on your PC."); }
    finally { busy.delete(id); acts++; paint(focus, true); }
    refresh();
  }

  function approval(a) {
    const box = el("li", "hub-item"), off = busy.has(a.id);
    box.append(el("h3", "", a.title));
    if (a.reason) box.append(el("p", "hub-why", a.reason));
    if (a.draft) {
      const full = open.has(a.id), long = a.draft.length > 160 || a.draft.split("\n").length > 4;
      box.append(el("p", "hub-draft" + (full || !long ? "" : " is-cut"), a.draft));
      if (long) {
        const more = button("hstr-quiet hub-more", full ? "Show less" : "Show full draft", "more:" + a.id, "", () => { if (full) open.delete(a.id); else open.add(a.id); paint("more:" + a.id, true); });
        more.setAttribute("aria-expanded", String(full)); box.append(more);
      }
    }
    const row = el("div", "hub-acts");
    const no = button("hstr-btn", "Deny", "no:" + a.id, "Deny: " + a.title, () => change(a.id, "approval_set", { id: a.id, decision: "denied" }, "Denied", "waiting"));
    const yes = button("hstr-btn is-main", "Approve", "yes:" + a.id, "Approve: " + a.title, () => change(a.id, "approval_set", { id: a.id, decision: "approved" }, "Approved. It's in Due today in Buddy Hub", "waiting"));
    no.disabled = yes.disabled = off;
    row.append(no, yes); box.append(row);
    return box;
  }
  function goal(g) {
    const row = el("li", "hub-goal"), words = el("div"), paused = g.status === "paused";
    words.append(el("h3", "", g.title), el("p", "", (paused ? "Paused" : "Active") + (g.schedule ? " · " + g.schedule : "")));
    const b = button("hstr-quiet", paused ? "Resume" : "Pause", "goal:" + g.id, (paused ? "Resume " : "Pause ") + g.title,
      () => change(g.id, "goal_set", { id: g.id, status: paused ? "active" : "paused" }, paused ? "Goal resumed" : "Goal paused", "goal:" + g.id));
    b.disabled = busy.has(g.id);
    row.append(words, b);
    return row;
  }
  function card(title, tag, list, draw, limit, all, toggle, focus) {
    const c = el("section", "hstr-card hub-card"), head = el("header"), h = el("h2", "", title), ul = el("ul");
    c.setAttribute("aria-label", title); h.tabIndex = -1; h.dataset.focus = focus;
    head.append(h); if (tag) head.append(el("span", "hub-count", tag));
    ul.append(...list.slice(0, all ? list.length : limit).map(draw));
    c.append(head, ul);
    if (list.length > limit) c.append(button("hstr-quiet hub-all", all ? "Show less" : "See all " + list.length, focus + "-all", "", toggle));
    return c;
  }
  function parts() {
    const out = [];
    if (data.approvals.length) {
      const c = card("Waiting for your OK", String(data.pending || data.approvals.length), data.approvals, approval, 2, allWaiting, () => { allWaiting = !allWaiting; paint("waiting-all", true); }, "waiting");
      c.append(el("p", "hub-note", "Nothing is sent. Approve adds it to Due today in Buddy Hub on your PC."));
      out.push(c);
    }
    if (data.goals.length) out.push(card("Goals", "", data.goals, goal, 3, allGoals, () => { allGoals = !allGoals; paint("goals-all", true); }, "goals"));
    return out;
  }
  function paint(focus, force) {
    if (!data) return;
    const key = JSON.stringify(data);
    if (key === shown && !force) return; // a background refresh never takes the place someone is at
    shown = key;
    views = views.filter((v) => v.isConnected || v.dataset.isNew);
    views.forEach((v) => draw(v, focus));
  }
  function draw(v, focus) {
    if (!focus && v.contains(document.activeElement)) focus = document.activeElement.dataset.focus;
    v.replaceChildren(...parts());
    if (v.dataset.sheet && !data.approvals.length) v.prepend(el("p", "r-empty", "Nothing is waiting for you."));
    const find = (f) => [...v.querySelectorAll("[data-focus]")].find((n) => n.dataset.focus === f);
    const at = focus && (find(focus) || find("waiting") || find("goals"));
    if (at) at.focus({ preventScroll: true });
  }
  function view(inSheet) {
    const v = el("div", "hstr hub"); if (inSheet) v.dataset.sheet = "1";
    v.dataset.isNew = "1"; views.push(v);
    if (data) draw(v);
    requestAnimationFrame(() => { delete v.dataset.isNew; });
    return v;
  }
  function openSheet() {
    const head = el("div", "r-sheet-head"), x = el("button", "r-btn is-sm", "Close"); x.type = "button"; x.addEventListener("click", host.closeSheet);
    head.append(el("h3", "", "Approvals and goals"), x);
    host.openSheet(head, view(true));
    refresh();
  }
  setInterval(() => { if (!document.hidden && client.isConnected() && !busy.size && views.some((v) => v.isConnected)) refresh(); }, 30000);
  return { refresh, view, openSheet, count: () => (data ? data.pending || 0 : 0) };
};
