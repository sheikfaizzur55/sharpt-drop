// Sharpt Drop Remote (Phone side): Home + Library interacting live with Sharpt PC over the paired PeerJS connection.
(() => {
  "use strict";
  const client = window.SharptDropClient;
  const homePane = document.getElementById("remoteHome");
  const libPane = document.getElementById("remoteLibrary");
  if (!client || !homePane || !libPane) return;

  const ICONS = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    lib: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    drop: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    cap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    video: '<rect width="18" height="14" x="3" y="5" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
  };

  const CATS = [
    { id: "write", label: "Write", icon: "pen", rows: [["Polish a rough message", "Polish this message: "], ["Reply to an email", "Reply to this email: "], ["Make it shorter & formal", "Make this shorter and more formal: "], ["Proofread my text", "Proofread this: "]] },
    { id: "create", label: "Create", icon: "spark", rows: [["Turn an idea into a prompt", "Turn this idea into an AI prompt: "], ["Image prompt", "Write an image prompt for: "], ["Social post", "Write a social post about: "], ["Design brief", "Write a short design brief for: "]] },
    { id: "plan", label: "Plan", icon: "compass", rows: [["Plan the steps", "Plan the steps to: "], ["Pros and cons", "List pros and cons of: "], ["Prioritise a list", "Prioritise this list: "]] },
    { id: "learn", label: "Learn", icon: "cap", rows: [["Explain simply", "Explain this simply: "], ["Quiz me on this", "Quiz me on this with 5 questions: "], ["Define a term", "Define this term simply: "]] },
    { id: "understand", label: "Understand", icon: "bulb", rows: [["5 key points", "Give me 5 key points of this: "], ["Explain like I am new", "Explain this like I am new to it: "], ["Next actions", "What should I do next from this: "]] },
    { id: "code", label: "Code", icon: "code", rows: [["Explain this code", "Explain this code simply: "], ["Write a snippet", "Write a snippet that: "], ["Fix or review code", "Fix or review this code: "]] },
    { id: "more", label: "PC tools", icon: "layers", rows: [["Summarise open PC tab", "__TAB__:Summarise the page open on my PC in clear key points."], ["Draft reply for PC email", "__TAB__:Draft a concise, polite reply to the email open on my PC."], ["Summarise open YouTube video", "__TAB__:Summarise the YouTube video open on my PC with key takeaways."]] }
  ];

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const svg = (name) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.innerHTML = ICONS[name] || ICONS.spark; return s; };
  const toast = (msg) => {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("open");
    clearTimeout(toast._tm); toast._tm = setTimeout(() => t.classList.remove("open"), 3000);
  };

  let activeTab = "drop"; // starts on Drop if unpaired; switches to Home smoothly once user taps
  let homeSub = "auto"; // 'auto' | 'page' | 'start' | 'all'
  let allCat = "write";
  let pcStatus = null;
  let useTab = false;
  let askBusy = false;
  let reply = null; // { text, engine }
  let planResult = null; // { steps, leftOut }
  let homeError = "";
  let draftPrompt = "";

  let libGroup = "all";
  let libQuery = "";
  let libItems = [];
  let libCounts = { all: 0, saved: 0, skills: 0, prompts: 0, projects: 0, chats: 0 };
  let libBusy = false;
  let libError = "";
  let addingNote = false;

  const navBtns = [...document.querySelectorAll(".r-nav-btn")];
  const sheetBg = el("div", "r-sheet-bg"); sheetBg.hidden = true;
  const sheet = el("div", "r-sheet"); sheetBg.append(sheet);
  document.body.append(sheetBg);
  sheetBg.addEventListener("click", (e) => { if (e.target === sheetBg) sheetBg.hidden = true; });

  function setTab(name) {
    activeTab = name;
    document.body.dataset.rtab = name;
    navBtns.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.rtab === name)));
    if (name === "home") { renderHome(); refreshStatus(); }
    if (name === "library") { renderLibrary(); refreshLibrary(); }
  }
  navBtns.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.rtab)));

  async function refreshStatus() {
    if (!client.isConnected()) return;
    try {
      pcStatus = await client.call("status", {}, 12000);
      // redrawing replaces the box being typed in, which closes the keyboard: the new status shows with the next redraw
      if (!homePane.contains(document.activeElement) || document.activeElement.tagName !== "TEXTAREA") renderHome();
    }
    catch (e) { /* keep old status */ }
  }

  async function runAsk(promptText, forceTab) {
    const p = String(promptText || draftPrompt || "").trim();
    if (!p || askBusy) return;
    askBusy = true; homeError = ""; reply = null; planResult = null;
    renderHome();
    try {
      const res = await client.call("ask", { prompt: p, useTab: forceTab != null ? forceTab : useTab }, 120000);
      reply = res;
    } catch (err) {
      homeError = (err && err.message) || "Could not reach Sharpt PC.";
    } finally {
      askBusy = false;
      renderHome();
    }
  }

  async function runGoalPlan() {
    const g = draftPrompt.trim();
    if (!g || askBusy) return;
    askBusy = true; homeError = ""; reply = null; planResult = null;
    renderHome();
    try {
      planResult = await client.call("agent_plan", { goal: g }, 120000);
    } catch (err) {
      homeError = (err && err.message) || "Could not plan goal on PC.";
    } finally {
      askBusy = false;
      renderHome();
    }
  }

  function renderHome() {
    homePane.replaceChildren();
    const online = client.isConnected();
    const banner = el("div", "r-banner" + (online ? "" : " is-off"));
    const bm = el("div", "r-banner-meta");
    if (!online) {
      bm.append(el("strong", null, "Not connected to Sharpt PC"), el("span", null, "Open Sharpt → Phone on PC, or tap Drop to pair."));
      const go = el("button", "r-btn is-sm is-primary", "Connect"); go.type = "button";
      go.onclick = () => setTab("drop");
      banner.append(bm, go);
      homePane.append(banner);
      return;
    }
    const tab = pcStatus && pcStatus.activeTab;
    bm.append(
      el("strong", null, pcStatus ? (pcStatus.engine ? "PC ready · " + pcStatus.engine : "PC connected (set up AI engine)") : "Connected to Sharpt PC"),
      el("span", null, tab ? "Open on PC: " + tab.title : "Ready to ask Sharpt on your PC")
    );
    const rf = el("button", "r-btn is-sm", "Refresh"); rf.type = "button"; rf.onclick = refreshStatus;
    banner.append(bm, rf);
    homePane.append(banner);

    // Compact Home tabs matching PC
    const hasPage = !!tab;
    const cur = homeSub === "auto" ? (hasPage ? "page" : "start") : (homeSub === "page" && !hasPage ? "start" : homeSub);
    const tabs = el("div", "r-tabs"); tabs.setAttribute("role", "tablist");
    const addPill = (id, lbl, ic) => {
      const b = el("button", "r-pill"); b.type = "button"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(cur === id));
      b.append(svg(ic), el("span", null, lbl));
      b.onclick = () => { homeSub = id; renderHome(); };
      tabs.append(b);
    };
    if (hasPage) addPill("page", tab.kind === "video" ? "This video" : tab.kind === "mail" ? "This email" : "This page", tab.kind === "video" ? "video" : tab.kind === "mail" ? "mail" : "globe");
    addPill("start", "Start", "spark");
    addPill("all", "All", "grid");
    homePane.append(tabs);

    // Active tab card
    const card = el("div", "r-card");
    const addRow = (icon, label, fn) => {
      const b = el("button", "r-row"); b.type = "button";
      b.append(svg(icon), el("span", null, label));
      b.onclick = fn; card.append(b);
    };
    if (cur === "page" && tab) {
      const hdr = el("div", "r-head-lbl", tab.kind === "video" ? "YouTube on PC" : tab.kind === "mail" ? "Email on PC" : "Page on PC");
      card.append(hdr);
      if (tab.kind === "video") {
        addRow("file", "Summarise this video", () => runAsk("Summarise the YouTube video open on my PC with key takeaways and timestamps.", true));
        addRow("video", "Recommend related topics", () => runAsk("Based on the YouTube video open on my PC, recommend 5 related topics to explore next.", true));
        addRow("bulb", "Explain key ideas simply", () => runAsk("Explain the main ideas in this YouTube video simply.", true));
      } else if (tab.kind === "mail") {
        addRow("file", "Summarise this email", () => runAsk("Summarise the email open on my PC: sender intent, key details, and next steps.", true));
        addRow("mail", "Draft a reply", () => runAsk("Draft a clear, polite reply to the email open on my PC.", true));
        addRow("compass", "List decisions & actions", () => runAsk("List every decision, date, and action item in the email open on my PC.", true));
      } else {
        addRow("file", "Summarise this page", () => runAsk("Summarise the page open on my PC in clear bullet points.", true));
        addRow("bulb", "Give me key points", () => runAsk("List the 5 most important points from the page open on my PC.", true));
        addRow("spark", "Turn into social posts", () => runAsk("Turn the page open on my PC into a short LinkedIn and X post.", true));
      }
    } else if (cur === "all") {
      const bar = el("div", "r-cat-tabs");
      CATS.forEach((c) => {
        const b = el("button", "r-cat-tab"); b.type = "button"; b.title = c.label; b.setAttribute("aria-label", c.label);
        b.setAttribute("aria-selected", String(allCat === c.id));
        b.append(svg(c.icon));
        b.onclick = () => { allCat = c.id; renderHome(); };
        bar.append(b);
      });
      card.append(bar);
      const cat = CATS.find((c) => c.id === allCat) || CATS[0];
      card.append(el("div", "r-head-lbl", cat.label));
      cat.rows.forEach(([label, prompt]) => {
        addRow(cat.icon, label, () => {
          if (prompt.startsWith("__TAB__:")) runAsk(prompt.slice(8), true);
          else { draftPrompt = prompt; renderHome(); homePane.querySelector(".r-textarea")?.focus(); }
        });
      });
    } else {
      card.append(el("div", "r-head-lbl", "Quick start"));
      addRow("pen", "Polish a rough message", () => { draftPrompt = "Polish this message: "; renderHome(); homePane.querySelector(".r-textarea")?.focus(); });
      addRow("spark", "Turn an idea into a prompt", () => { draftPrompt = "Turn this idea into an AI prompt: "; renderHome(); homePane.querySelector(".r-textarea")?.focus(); });
      addRow("compass", "Plan the steps", () => { draftPrompt = "Plan the steps to: "; renderHome(); homePane.querySelector(".r-textarea")?.focus(); });
      addRow("code", "Write or fix code", () => { draftPrompt = "Help me with this code: "; renderHome(); homePane.querySelector(".r-textarea")?.focus(); });
    }
    homePane.append(card);

    // Ask PC Composer
    const box = el("div", "r-card"); const pad = el("div", "r-pad");
    const ta = el("textarea", "r-textarea");
    ta.placeholder = "Ask Sharpt on your PC…";
    ta.value = draftPrompt;
    ta.oninput = () => { draftPrompt = ta.value; };
    const acts = el("div", "r-actions");
    const tabPill = el("button", "r-pill", "Include PC tab"); tabPill.type = "button";
    tabPill.setAttribute("aria-pressed", String(useTab));
    tabPill.onclick = () => { useTab = !useTab; tabPill.setAttribute("aria-pressed", String(useTab)); };
    const askBtn = el("button", "r-btn is-primary", askBusy ? "Working on PC…" : "Ask PC"); askBtn.type = "button";
    askBtn.disabled = askBusy;
    askBtn.onclick = () => runAsk(ta.value);
    const planBtn = el("button", "r-btn", "Plan goal"); planBtn.type = "button";
    planBtn.disabled = askBusy;
    planBtn.onclick = runGoalPlan;
    acts.append(askBtn, planBtn, tabPill);
    pad.append(ta, acts);
    box.append(pad);
    homePane.append(box);

    if (homeError) {
      const er = el("div", "r-banner is-off"); er.append(el("span", null, homeError)); homePane.append(er);
    }

    if (planResult) {
      const pc = el("div", "r-card");
      pc.append(el("div", "r-head-lbl", "Goal Agent Plan"));
      (planResult.steps || []).forEach((s) => {
        const row = el("div", "r-row");
        const meta = el("div", "r-row-meta");
        meta.append(el("strong", null, s.label), el("span", null, s.instruction || ""));
        const badge = el("span", "r-badge" + (s.risk === "approve" ? " is-ok" : ""), s.risk === "approve" ? "Needs OK on PC" : "Auto");
        row.append(meta, badge);
        pc.append(row);
      });
      if (planResult.leftOut && planResult.leftOut.length) {
        const p = el("div", "r-pad"); p.append(el("span", null, "Left out: " + planResult.leftOut.join("; "))); pc.append(p);
      }
      homePane.append(pc);
    }

    if (reply) {
      const rc = el("div", "r-card"); const rp = el("div", "r-pad");
      rp.append(el("div", "r-head-lbl", "Reply from PC" + (reply.engine ? " · " + reply.engine : "")));
      rp.append(el("p", "r-reply", reply.text));
      const ra = el("div", "r-actions");
      const cpy = el("button", "r-btn is-sm", "Copy"); cpy.type = "button";
      cpy.onclick = () => navigator.clipboard.writeText(reply.text).then(() => toast("Copied"));
      const sav = el("button", "r-btn is-sm", "Save to Library"); sav.type = "button";
      sav.onclick = async () => {
        try { await client.call("library_save", { title: draftPrompt.slice(0, 60) || "From Sharpt phone", text: reply.text }); toast("Saved to PC Library"); }
        catch (e) { toast(e.message); }
      };
      const snd = el("button", "r-btn is-sm", "Send to Drop"); snd.type = "button";
      snd.onclick = () => { client.sendText(reply.text); toast("Sent to Drop"); };
      ra.append(cpy, sav, snd);
      rp.append(ra); rc.append(rp);
      homePane.append(rc);
    }
  }

  // ---------- Library ----------
  async function refreshLibrary() {
    if (!client.isConnected()) return;
    libBusy = true; libError = ""; renderLibrary();
    try {
      const res = await client.call("library_list", { group: libGroup, query: libQuery }, 15000);
      libItems = res.items || [];
      libCounts = res.counts || libCounts;
    } catch (err) {
      libError = (err && err.message) || "Could not load PC Library.";
    } finally {
      libBusy = false;
      renderLibrary();
    }
  }

  async function openDetail(item) {
    sheet.replaceChildren(el("p", "r-empty", "Loading from PC…"));
    sheetBg.hidden = false;
    try {
      const full = await client.call("library_get", { id: item.id }, 15000);
      sheet.replaceChildren();
      const head = el("div", "r-sheet-head");
      head.append(el("h3", null, full.title || "Untitled"));
      const x = el("button", "r-btn is-sm", "Close"); x.type = "button"; x.onclick = () => { sheetBg.hidden = true; };
      head.append(x);
      sheet.append(head);
      sheet.append(el("span", "r-badge", full.kind || item.kind));
      if (full.text || full.url) sheet.append(el("p", "r-reply", full.text || full.url));
      const acts = el("div", "r-actions");
      const cpy = el("button", "r-btn is-sm", "Copy"); cpy.type = "button";
      cpy.onclick = () => navigator.clipboard.writeText(full.text || full.url || "").then(() => toast("Copied"));
      acts.append(cpy);
      if (full.url) {
        const op = el("button", "r-btn is-sm is-primary", "Open on PC"); op.type = "button";
        op.onclick = async () => { try { await client.call("open_tab", { url: full.url }); toast("Opened on PC"); } catch (e) { toast(e.message); } };
        acts.append(op);
      }
      if (full.group === "prompts" || full.group === "skills") {
        const use = el("button", "r-btn is-sm is-primary", "Use in Home"); use.type = "button";
        use.onclick = () => { draftPrompt = full.text || full.title; sheetBg.hidden = true; setTab("home"); };
        acts.append(use);
      }
      if (full.deletable) {
        const del = el("button", "r-btn is-sm is-danger", "Delete"); del.type = "button";
        del.onclick = async () => {
          try { await client.call("library_delete", { id: full.id }); sheetBg.hidden = true; toast("Deleted on PC"); refreshLibrary(); }
          catch (e) { toast(e.message); }
        };
        acts.append(del);
      }
      sheet.append(acts);
    } catch (err) {
      sheet.replaceChildren(el("p", "r-empty", err.message || "Could not load item."));
    }
  }

  let searchRow = null; // kept between renders, so the keyboard stays open while searching
  function renderLibrary() {
    const chipScroll = libPane.querySelector(".r-tabs")?.scrollLeft || 0;
    const online = client.isConnected();
    [...libPane.children].forEach((n) => { if (!online || n !== searchRow) n.remove(); });
    if (!online) {
      const b = el("div", "r-banner is-off");
      const m = el("div", "r-banner-meta");
      m.append(el("strong", null, "Not connected to Sharpt PC"), el("span", null, "Pair in Drop to browse & save to your PC Library."));
      const go = el("button", "r-btn is-sm is-primary", "Connect"); go.type = "button"; go.onclick = () => setTab("drop");
      b.append(m, go); libPane.append(b); return;
    }

    if (!searchRow) {
      searchRow = el("div", "r-search-row");
      const inp = el("input", "r-input"); inp.type = "search"; inp.placeholder = "Search PC Library…";
      let qTimer = 0;
      inp.oninput = () => { libQuery = inp.value; clearTimeout(qTimer); qTimer = setTimeout(refreshLibrary, 260); };
      const addBtn = el("button", "r-btn is-primary"); addBtn.type = "button";
      addBtn.onclick = () => { addingNote = !addingNote; renderLibrary(); };
      searchRow.append(inp, addBtn);
    }
    searchRow.lastChild.textContent = addingNote ? "Cancel" : "+ Save";
    if (!searchRow.isConnected) libPane.append(searchRow);

    if (addingNote) {
      const f = el("div", "r-card"); const p = el("div", "r-pad");
      const ti = el("input", "r-input"); ti.placeholder = "Title (optional)";
      const tx = el("textarea", "r-textarea"); tx.placeholder = "Paste a link or write a note to save on PC…";
      const sv = el("button", "r-btn is-primary", "Save to PC Library"); sv.type = "button";
      sv.onclick = async () => {
        if (!tx.value.trim()) return;
        try { await client.call("library_save", { title: ti.value, text: tx.value }); addingNote = false; toast("Saved to PC Library"); refreshLibrary(); }
        catch (e) { toast(e.message); }
      };
      p.append(ti, tx, sv); f.append(p); libPane.append(f);
    }

    const pills = el("div", "r-tabs");
    [["all", "All"], ["saved", "Saved"], ["skills", "Skills"], ["prompts", "Prompts"], ["projects", "Projects"], ["chats", "Chats"]].forEach(([id, lbl]) => {
      const b = el("button", "r-pill", lbl + " " + (libCounts[id] || 0)); b.type = "button";
      b.setAttribute("aria-pressed", String(libGroup === id));
      b.onclick = () => { libGroup = id; refreshLibrary(); };
      pills.append(b);
    });
    libPane.append(pills);
    pills.scrollLeft = chipScroll;

    if (libError) { const e = el("div", "r-banner is-off"); e.append(el("span", null, libError)); libPane.append(e); }

    const card = el("div", "r-card");
    if (libBusy && !libItems.length) card.append(el("p", "r-empty", "Loading your PC Library…"));
    else if (!libItems.length) card.append(el("p", "r-empty", "Nothing found in this section."));
    else {
      libItems.forEach((it) => {
        const row = el("button", "r-row"); row.type = "button";
        const meta = el("div", "r-row-meta");
        meta.append(el("strong", null, it.title), el("span", null, it.preview || it.kind));
        row.append(svg(it.group === "saved" ? "lib" : it.group === "chats" ? "mail" : it.group === "skills" ? "spark" : "file"), meta, el("span", "r-badge", it.kind));
        row.onclick = () => openDetail(it);
        card.append(row);
      });
    }
    libPane.append(card);
  }

  client.onConn((ready) => {
    if (activeTab === "home") { renderHome(); if (ready) refreshStatus(); }
    if (activeTab === "library") { renderLibrary(); if (ready) refreshLibrary(); }
  });

  setTab("drop");
})();
