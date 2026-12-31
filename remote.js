// Buddy Drop Remote (Phone side): Home, Agent and Library interacting live with Buddy PC over the paired PeerJS connection.
(() => {
  "use strict";
  const client = window.SharptDropClient;
  const homePane = document.getElementById("remoteHome");
  const libPane = document.getElementById("remoteLibrary");
  const agentPane = document.getElementById("remoteAgent");
  const chatPane = document.getElementById("remoteChat");
  const tasksPane = document.getElementById("remoteTasks");
  if (!client || !homePane || !libPane || !agentPane || !chatPane || !tasksPane) return;

  const ICONS = {
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    lib: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    drop: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    fresh: '<path d="M12 5v14M5 12h14"/>',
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
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    // the same drawings as Home in the side panel
    agent: '<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    aiprompt: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
    polish: '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/>',
    plan: '<line x1="10" x2="21" y1="6" y2="6"/><line x1="10" x2="21" y1="12" y2="12"/><line x1="10" x2="21" y1="18" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
    shorter: '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/>',
    task: '<path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17M11 6h10M11 12h10M11 18h10"/>',
    screen: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>',
    phone: '<path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    next: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    done: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    fail: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16h.01"/>',
    run: '<path d="M21 12a9 9 0 1 1-6.2-8.6"/>'
  };

  // A row that ends in ": " waits for the person's words; the others are sent at once
  const CATS = [
    { id: "write", label: "Write", icon: "pen", rows: [["Polish a rough message", "Polish this message: "], ["Reply to an email", "Reply to this email: "], ["Make it shorter and formal", "Make this shorter and more formal: "], ["Proofread my text", "Proofread this: "]] },
    { id: "plan", label: "Plan", icon: "compass", rows: [["Plan the steps", "Plan the steps to: "], ["Pros and cons", "List pros and cons of: "], ["Prioritise a list", "Prioritise this list: "], ["Plan a goal for the PC agent", "__PLAN__"]] },
    { id: "learn", label: "Learn", icon: "cap", rows: [["Explain simply", "Explain this simply: "], ["Get 5 key points", "Give me 5 key points of this: "], ["Quiz me", "Quiz me with 5 questions on: "], ["Find the next actions", "What should I do next from this: "]] },
    { id: "create", label: "Create", icon: "spark", rows: [["Turn an idea into a prompt", "Turn this idea into an AI prompt: "], ["Image prompt", "Write an image prompt for: "], ["Social post", "Write a social post about: "], ["Design brief", "Write a short design brief for: "]] },
    { id: "code", label: "Code", icon: "code", rows: [["Explain this code", "Explain this code simply: "], ["Write a snippet", "Write a snippet that: "], ["Fix or review code", "Fix or review this code: "]] }
  ];
  const PAGE = {
    page: { name: "page", icon: "globe", rows: [["Summarise this page", "Summarise this page in clear bullet points."], ["Give me the key points", "List the 5 most important points from this page."], ["Turn it into social posts", "Turn this page into a short LinkedIn post and an X post."]] },
    mail: { name: "email", icon: "mail", rows: [["Draft a reply", "Draft a clear, polite reply to this email."], ["Summarise this email", "Summarise this email: what the sender wants, key details and next steps."], ["List decisions and actions", "List every decision, date and action in this email."]] },
    video: { name: "video", icon: "video", rows: [["Summarise this video", "Summarise this video with key takeaways and timestamps."], ["Explain the key ideas", "Explain the main ideas in this video simply."], ["Suggest related topics", "Based on this video, suggest 5 related topics to explore next."]] }
  };
  // Context-aware follow-up chips matched to the actual result (not always writing tone tweaks!)
  function smartFollowUps(question, answer) {
    const q = String(question || "").toLowerCase();
    const a = String(answer || "");
    const al = a.toLowerCase();
    const numLines = (a.match(/(?:^|\n)[^\n]{0,40}:\s*\d+(?:[.,]\d+)?%?(?:\b|$)/g) || []).length;
    const hasPercent = /\b\d+(?:\.\d+)?%/.test(a);
    const isPlan = /\b(plan|steps?|roadmap|checklist|timeline|milestone|strategy|how to)\b/.test(q) && /\n\s*(?:\d+\.|[-*•])/.test(a);
    if (!isPlan && /\b(stats|metrics|kpi|dashboard|analytics|report|boards?|repos?|commits?|pull requests?|pipelines?|revenue|sales|work items?|members|last \d+ days)\b/.test(q + " " + al) && (numLines >= 2 || hasPercent)) {
      return [["Key insights", "Highlight the top 3 insights and anything unusual in these numbers."], ["Risks & gaps", "Point out any missing metrics, risks, or bottlenecks in this data."], ["Next steps", "Suggest 3 concrete action items based on these stats."], ["Explain simply", "Explain what these numbers mean in plain words."]];
    }
    if (/\b(cart|checkout|delivery|blinkit|swiggy|zomato|irctc|makemytrip|redbus|bookmyshow|goibibo|sold[- ]out|in stock|out of stock|seat availability|ticket|fare|showtime)\b/.test(q + " " + al)) {
      return [["Compare prices", "Compare the prices, discounts, and value across the available options."], ["Best pick", "Which option looks best overall and why?"], ["Check limits", "Highlight any sold-out items, minimum order, fees, or cancellation rules."], ["Quick checklist", "Give me a short checklist before confirming or paying."]];
    }
    if (/```|\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=|\bfunction\s*\w*\s*\(|\bdef\s+\w+\s*\(|\bSELECT\b[^\n]+\bFROM\b|=>|\bstack trace\b|\bException:/.test(a) || /\b(?:(?<!(?:promo|dress|qr|zip|pin|coupon) )code|bugs?|debug|regex|sql|api|json|html|css|python|javascript)\b/.test(q)) {
      return [["Explain it", "Explain how this works step by step."], ["Find bugs", "Check this for bugs, edge cases, or performance issues."], ["Add comments", "Add clear short comments to the code."], ["Simplify", "Show a cleaner, simpler version."]];
    }
    if (/\b(pros and cons|compare|vs\.?|versus|difference between|comparison)\b/.test(q) || (/\bpros\b/i.test(a) && /\bcons\b/i.test(a))) {
      return [["Recommend one", "Based on this comparison, which option do you recommend and why?"], ["Add criteria", "Add 2 more useful criteria to compare."], ["Short summary", "Summarise the main takeaway in 2 lines."], ["Next steps", "What should I check next to decide?"]];
    }
    if (isPlan) {
      return [["Add timeline", "Add a realistic timeline or effort estimate to each step."], ["Risks", "What could go wrong and how do I avoid it?"], ["Break down step 1", "Break step 1 into smaller actionable tasks."], ["Shorter", "Condense this into 5 crisp bullet points."]];
    }
    if (/\b(email|mail|reply|message|whatsapp|dm|slack|post|linkedin|tweet|caption|rewrite|polish|proofread|formal|polite|tone|translate|letter|subject line)\b/.test(q) || /^(?:hi |hello |dear |best regards|warm regards|thanks,)/im.test(a)) {
      return [["Shorter", "Make it shorter and keep the key points."], ["More polite", "Rewrite it in a warmer, more polite tone."], ["More formal", "Make it more formal."], ["Simpler", "Say it in simpler words."]];
    }
    return [["Key takeaways", "List the 3 to 5 most important takeaways."], ["Give example", "Give a concrete, practical example."], ["Next steps", "What should I do next based on this?"], ["Go deeper", "Go deeper with more detail and context on the main points."]];
  }

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const svg = (name) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.innerHTML = ICONS[name] || ICONS.spark; return s; };
  const toast = (msg) => {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("open");
    clearTimeout(toast._tm); toast._tm = setTimeout(() => t.classList.remove("open"), 3000);
  };

  let activeTab = "drop";
  let allCat = "write";
  let pcStatus = null;
  let useTab = false; // "This page": the page open on the PC (or a picked tab) goes along with every message while on
  let selectedTab = null; // null = follow active PC tab; or { id, title, url, kind }
  let start = ""; // "write" or "prompt": a new chat is being set up, while the last one waits on Home
  const PROMPT = { type: "Text", from: "idea", detail: "Standard" }; // the options of the AI prompt page
  let mode = null; // what the next message is for: { type: "skill", id, title } or { type: "plan" }

  // The chat with the PC. Kept on this phone only, until New chat or Settings > Clear
  const CHAT_KEY = "sharpt-home-chat";
  const KEEP = 40;
  let thread = []; // { role: "user"|"assistant"|"error", text, note, req }
  try { thread = (JSON.parse(localStorage.getItem(CHAT_KEY)) || []).filter((m) => m && typeof m.text === "string"); } catch { /* start empty */ }
  const keepThread = () => { try { if (thread.length) localStorage.setItem(CHAT_KEY, JSON.stringify(thread.slice(-KEEP))); else localStorage.removeItem(CHAT_KEY); } catch { /* full or blocked: the chat still works */ } };
  addEventListener("message", (e) => { if (e.origin === location.origin && e.data?.sharptCleared === "all") { if (job) stop(); thread = []; older = []; keepOlder(); keepThread(); newChat(); paintBento(); } });
  // Chats before the last one, newest first. On this phone only, too
  const OLD_KEY = "sharpt-home-chats-old", KEEP_OLD = 6;
  let older = [];
  try { older = (JSON.parse(localStorage.getItem(OLD_KEY)) || []).filter((t) => Array.isArray(t) && t.length && t.every((m) => m && typeof m.text === "string")); } catch { /* start empty */ }
  const keepOlder = () => { try { if (older.length) localStorage.setItem(OLD_KEY, JSON.stringify(older)); else localStorage.removeItem(OLD_KEY); } catch { /* full or blocked */ } };
  const chatName = (t) => { const m = t.find((x) => x.role === "user") || t[0]; return String(m ? m.text : "").replace(/\s+/g, " ").slice(0, 90); };
  function putAway() { if (thread.length) { older = [thread.slice(-KEEP), ...older].slice(0, KEEP_OLD); keepOlder(); } thread = []; keepThread(); }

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
  let sheetHistoryPushed = false;
  let sheetClosingFromPop = false;
  new MutationObserver(() => {
    if (!sheetBg.hidden && !sheetHistoryPushed) {
      sheetHistoryPushed = true;
      try { history.pushState({ sharptSheet: true }, ""); } catch { /* ignore */ }
    } else if (sheetBg.hidden && sheetHistoryPushed) {
      sheetHistoryPushed = false;
      if (!sheetClosingFromPop && history.state?.sharptSheet) {
        try { history.back(); } catch { /* ignore */ }
      }
      sheetClosingFromPop = false;
    }
  }).observe(sheetBg, { attributes: true, attributeFilter: ["hidden"] });
  addEventListener("popstate", () => {
    if (!sheetBg.hidden) {
      sheetClosingFromPop = true;
      sheetBg.hidden = true;
    }
  });

  // What went wrong with the PC, in one place that is on every tab: a dropped connection, or something that didn't get through.
  // It stays until it works or is closed; closing it hides only this problem, and a new one shows again
  const sync = (() => {
    const bar = el("section", "r-sync"), words = el("div", "r-sync-words"), title = el("strong"), text = el("span"), again = el("button", "r-btn is-primary", "Retry"), x = el("button", "r-sync-x");
    const bad = new Map(); // what -> { title, text, retry }
    let lost = false, closed = "", trying = false;
    bar.hidden = true; bar.setAttribute("aria-label", "Connection to your PC"); words.setAttribute("role", "status");
    again.type = x.type = "button"; x.append(svg("close")); x.setAttribute("aria-label", "Dismiss"); x.title = "Dismiss";
    words.append(title, text); bar.append(words, again, x);
    document.querySelector(".appbar").after(bar);
    const now = () => {
      if (lost) return activeTab === "drop" ? null : { key: "lost", title: "Connection to your PC dropped", text: "Trying again. Keep Buddy open on your PC." }; // Drop has its own line with Retry
      if (!client.isConnected()) return null;
      const mine = (b) => /^(?:act:|capture)/.test(b[0]), first = [...bad].sort((a, b) => mine(b) - mine(a))[0]; // what the person did comes first
      return first ? { key: [...bad.keys()].join(), title: first[1].title, text: first[1].text } : null;
    };
    function paint() {
      const p = now();
      document.body.classList.toggle("sync-lost", !!p && p.key === "lost" && closed !== p.key);
      bar.hidden = !p || closed === p.key;
      again.disabled = trying; again.textContent = trying ? "Trying\u2026" : "Retry";
      if (!p) return;
      if (title.textContent !== p.title) title.textContent = p.title;
      if (text.textContent !== p.text) text.textContent = p.text;
    }
    x.onclick = () => { const p = now(); closed = p ? p.key : ""; paint(); };
    again.onclick = async () => {
      trying = true; paint();
      if (lost) { client.retry(); await new Promise((r) => setTimeout(r, 4000)); }
      else await Promise.allSettled([...bad.values()].map((b) => b.retry()));
      trying = false; paint();
    };
    return {
      paint,
      conn(ready) { if (ready) { lost = false; if (closed === "lost") closed = ""; } paint(); },
      drop() { lost = true; paint(); },
      failed(what, name, e, retry) {
        const said = (e && e.message) || "Couldn't reach Buddy on your PC.";
        if (!client.isConnected() && !/^(?:act:|capture)/.test(what)) return; // the dropped connection already says it
        bad.set(what, { title: name, text: /^Unsupported remote action/.test(said) ? "Buddy on your PC is an older version. Update and reload it there." : said, retry });
        paint();
      },
      synced(what) { if (!bad.delete(what)) return; if (!bad.size && closed !== "lost") closed = ""; paint(); }
    };
  })();

  // The string, Due today and Read later, as on Home in the side panel (string.js). The PC keeps them
  const str = window.SharptPhoneString ? window.SharptPhoneString({
    client, toast, failed: sync.failed, synced: sync.synced,
    pcTab: () => pcStatus && pcStatus.activeTab,
    openSheet: (...nodes) => { sheet.replaceChildren(...nodes); sheet.scrollTop = 0; sheetBg.hidden = false; },
    closeSheet: () => { sheetBg.hidden = true; },
    onChange: () => repaint()
  }) : null;

  // Approvals and goals from the Hub on the PC (hub.js)
  const hub = window.BuddyPhoneHub ? window.BuddyPhoneHub({
    client, toast, failed: sync.failed, synced: sync.synced,
    openSheet: (...nodes) => { sheet.replaceChildren(...nodes); sheet.scrollTop = 0; sheetBg.hidden = false; },
    closeSheet: () => { sheetBg.hidden = true; },
    onChange: () => repaint()
  }) : null;

  // Home and Library are the two tabs. Everything else opens on top, with Back in the top row and the phone's own Back button
  const ROOTS = ["home", "library"], ROOMS = [...ROOTS, "chat", "agent", "tasks", "drop"];
  let rootTab = "home";
  const roomTitle = document.getElementById("roomTitle");
  function paintTitle() {
    const t = { agent: "Agent", tasks: "Tasks", drop: "Drop", library: "Library", home: "Home", chat: start === "prompt" ? "AI prompt" : start || !thread.length ? "Write" : "Chat" }[activeTab];
    if (roomTitle.textContent !== t) roomTitle.textContent = t;
  }
  function showRoom(name) {
    activeTab = name;
    if (ROOTS.includes(name)) rootTab = name;
    document.body.dataset.rtab = name;
    navBtns.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.rtab === name)));
    paintTitle(); sync.paint();
    if (name === "home") { paintBento(); refreshStatus(); }
    if (name === "chat") paintChat();
    if (name === "agent") openAgent();
    if (name === "tasks") { paintTasks(); refreshTasks(); }
    if (name === "library") { renderLibrary(); refreshLibrary(); }
  }
  function setTab(name) {
    if (!ROOMS.includes(name)) name = "home";
    if (name !== activeTab && !ROOTS.includes(name)) { try { history.pushState({ room: name }, ""); } catch { /* the Back arrow still works */ } }
    showRoom(name);
  }
  addEventListener("popstate", (e) => {
    const st = e.state;
    if (st && st.room) { if (st.room !== activeTab) showRoom(st.room); }
    else if (st && (st.sharptSheet || st.layer)) { if (sheetBg.hidden) history.back(); } // left behind by a sheet that opened a page
    else if (!ROOTS.includes(activeTab)) showRoom(rootTab);
  });
  document.getElementById("roomBack").onclick = () => { if (history.state && history.state.room) history.back(); else showRoom(rootTab); };
  navBtns.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.rtab)));
  function repaint() { if (activeTab === "home") paintBento(); if (activeTab === "chat") paintChips(); }

  async function refreshStatus() {
    if (!client.isConnected()) return;
    if (str) str.refresh();
    if (hub) hub.refresh();
    refreshTasks();
    try { pcStatus = await client.call("status", {}, 12000); sync.synced("status"); if (activeTab === "chat") paintChat(); repaint(); }
    catch (e) { sync.failed("status", "Couldn't sync with your PC", e, refreshStatus); } // the old status stays
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && activeTab === "home") refreshStatus(); });

  // ---------- Home: the same tiles, in the same order, as Home in the side panel (extension/home-center.js) ----------
  const press = (cls, run) => { const b = el("button", cls); b.type = "button"; b.onclick = run; return b; };
  const ico = (name, cls) => { const s = el("span", cls || "row-ico"); s.setAttribute("aria-hidden", "true"); s.append(svg(name)); return s; };
  const sheetHead = (title) => { const head = el("div", "r-sheet-head"), x = el("button", "r-btn is-sm", "Close"); x.type = "button"; x.onclick = () => { sheetBg.hidden = true; }; head.append(el("h3", null, title), x); return head; };
  const tellOff = () => { if (client.isConnected()) return false; toast("Connect to your PC first."); return true; };
  function offBanner() {
    const off = el("div", "r-banner is-off"), m = el("div", "r-banner-meta"), b = el("button", "r-btn is-sm is-primary", "Connect"); b.type = "button"; b.onclick = () => setTab("drop");
    m.append(el("strong", null, "Not connected to your PC"), el("span", null, "On your PC, open Buddy, then Phone."));
    off.append(m, b); return off;
  }
  const big = (cls, icon, title, line, run) => {
    const b = press("home-big " + cls, run), words = el("span", "home-big-words");
    words.append(el("b", null, title), el("small", null, line)); b.append(ico(icon, "home-big-ico"), words, ico("chev", "row-go")); return b;
  };
  const line = (icon, text, run) => { const b = press("suggest-row", run); b.append(ico(icon), el("span", "row-lbl", text)); return b; };

  // Drawn once; after that only what changed is filled in, so a refresh never moves what someone is about to tap
  let bento = null;
  function buildBento() {
    const off = offBanner(), ok = hub ? hub.view("ok") : el("div"), strip = str ? str.view() : el("div"), grid = el("div", "bento");
    const page = big("is-tile", "globe", "Use this page", "", openPageSheet), prompt = big("is-tile is-wide", "aiprompt", "Make an AI prompt", "For text, images, video, audio, code or UI", () => openWrite("prompt"));
    const write = el("section", "home-card bento-write"), tasks = el("section", "home-card bento-tasks");
    write.append(el("h2", null, "Improve your writing"), line("polish", "Polish a rough message", () => openWrite("write", "Polish this message: ")), line("plan", "Plan the steps", () => openWrite("write", "Plan the steps to: ")),
      line("shorter", "Shorter or more formal", () => openWrite("write", "Make this shorter and more formal: ")), line("grid", "More writing tools", () => openWrite("write")));
    grid.append(big("is-main is-wide", "agent", "Do a task with Agent", "Answer one question at a time", () => { agentStep = 1; setTab("agent"); }), page, prompt, write, tasks);
    const acts = el("div", "home-acts"); acts.setAttribute("role", "group"); acts.setAttribute("aria-label", "What Buddy can do");
    const act = (icon, name, run) => { const b = press("home-act", run); b.append(svg(icon), el("span", null, name)); acts.append(b); return b; };
    act("task", "Follow-up", openFollowUp); const tasksBtn = act("task", "Tasks", () => setTab("tasks")); act("screen", "Capture", openCapture); act("phone", "Drop", () => setTab("drop"));
    const last = press("last-chat", openChat); last.append(ico("chat"), el("span"), ico("chev", "row-go"));
    homePane.replaceChildren(off, ok, strip, grid, acts, last);
    bento = { off, ok, page, prompt, write, tasks, tasksBtn, last };
  }
  function paintBento() {
    if (!bento) buildBento();
    const b = bento, tab = pcStatus && client.isConnected() ? pcStatus.activeTab : null, kind = tab && (PAGE[tab.kind] || PAGE.page);
    b.off.hidden = client.isConnected();
    b.ok.hidden = !(hub && hub.count());
    b.page.hidden = !tab; b.prompt.classList.toggle("is-wide", !tab);
    if (tab) {
      b.page.querySelector("b").textContent = "Use this " + kind.name; b.page.querySelector("small").textContent = tab.title || "The page open on your PC";
      b.page.querySelector(".home-big-ico").replaceChildren(svg(kind.icon));
    }
    paintTasksTile();
    b.last.hidden = !thread.length;
    if (thread.length) { b.last.querySelector("span:not([aria-hidden])").textContent = chatName(thread); b.last.setAttribute("aria-label", "Open chat: " + chatName(thread)); }
  }
  // The page open on the PC, with what fits it
  function openPageSheet() {
    const tab = pcStatus && pcStatus.activeTab; if (!tab || tellOff()) return;
    const kind = PAGE[tab.kind] || PAGE.page;
    const other = el("button", "r-btn", "Pick another tab"); other.type = "button"; other.onclick = pickTab;
    sheet.replaceChildren(sheetHead("Use this " + kind.name), el("p", "h-page", tab.title), list(kind.rows.map(([n, t]) => [n, t, kind.icon]), (text) => {
      sheetBg.hidden = true; selectedTab = null;
      if (openWrite("write")) { useTab = true; send({ text, useTab: true }); }
    }), other);
    sheet.scrollTop = 0; sheetBg.hidden = false;
  }
  // Follow-up: what needs an OK, what is due, and a reminder in your own words
  function openFollowUp() {
    if (tellOff()) return;
    const parts = [sheetHead("Follow-up"), addBox("Remind me to call mum at 5 pm", "Remind me")];
    if (hub && hub.count()) parts.push(hub.view("ok"));
    if (str) parts.push(str.view(true));
    sheet.replaceChildren(...parts); sheet.scrollTop = 0; sheetBg.hidden = false;
    if (str) str.refresh();
  }

  // ---------- Tasks: the tile on Home, the list, and one task ----------
  let tasks = null, tasksError = "", tasksAsk = 0;
  async function refreshTasks() {
    if (!client.isConnected()) return;
    const mine = ++tasksAsk;
    try { const r = await client.call("tasks_list", {}, 15000); if (mine !== tasksAsk) return; tasks = (r && Array.isArray(r.tasks)) ? r.tasks : []; tasksError = ""; }
    catch (e) { if (mine !== tasksAsk) return; tasksError = (e && e.message) || "Could not load your tasks."; }
    if (activeTab === "home") paintBento(); if (activeTab === "tasks") paintTasks();
  }
  setInterval(() => { if (!document.hidden && client.isConnected() && (activeTab === "home" || activeTab === "tasks")) refreshTasks(); }, 30000);
  // What matters most about a task right now, in the same words as on the PC
  function taskState(t) {
    if (t.running) return ["run", "Running now"];
    if (t.lastOk === false) return ["fail", "Didn\u2019t finish"];
    if (t.unread) return ["done", "New result"];
    if (t.on && t.next) return ["next", "Next: " + t.next];
    if (!t.on) return t.lastOk ? ["done", "Finished"] : ["next", "Off"];
    return ["next", t.when || "Scheduled"];
  }
  const taskOrder = (list) => { const n = (t) => (t.running ? 0 : t.lastOk === false ? 1 : t.unread ? 2 : t.on ? 3 : 4); return [...list].sort((a, b) => n(a) - n(b)); };
  function taskRow(t) {
    const [state, text] = taskState(t), b = press("suggest-row", () => openTask(t)), words = el("span", "task-words");
    words.append(el("span", "row-lbl", t.title), el("small", null, text)); b.append(ico(state), words);
    b.dataset.task = t.id; b.dataset.state = state; b.classList.toggle("is-new", !!t.unread); return b;
  }
  let tileShown = "";
  function paintTasksTile() {
    const card = bento.tasks, live = (tasks || []).filter((t) => t.on || t.unread), key = JSON.stringify(live);
    bento.tasksBtn.classList.toggle("has-new", live.some((t) => t.unread));
    bento.tasksBtn.setAttribute("aria-label", live.some((t) => t.unread) ? "Tasks, new result" : "Tasks");
    card.hidden = !live.length; bento.write.classList.toggle("is-alone", !live.length);
    if (key === tileShown) return;
    tileShown = key;
    const held = card.contains(document.activeElement) ? document.activeElement.dataset.task : null;
    const top = el("h2", null, "Your tasks"); top.append(el("span", "bento-count", String(live.length)));
    const all = line("grid", "All tasks", () => setTab("tasks")); all.dataset.task = "all";
    card.replaceChildren(top, ...taskOrder(live).slice(0, 3).map(taskRow), all);
    if (held) ([...card.querySelectorAll("button")].find((x) => x.dataset.task === held) || all).focus({ preventScroll: true });
  }

  // A task or reminder in plain words: the PC reads the day and time from them
  let adding = { what: "", id: "" };
  function addBox(hint, label) {
    const pad = el("div", "r-card t-add"), inp = el("textarea", "r-textarea"), row = el("div", "t-add-row"), add = el("button", "r-btn is-primary", label);
    inp.placeholder = hint; inp.rows = 2; inp.setAttribute("aria-label", label === "Schedule it" ? "Describe a task" : "What to remind you about, and when"); add.type = "button"; add.disabled = true;
    inp.oninput = () => { add.disabled = !inp.value.trim(); };
    add.onclick = async () => {
      const val = inp.value.trim(); if (!val || tellOff()) return;
      add.disabled = true; add.textContent = "Adding\u2026";
      if (adding.what !== val) adding = { what: val, id: newId("add") };
      try {
        const made = await client.call("task_create", { what: val, taskId: adding.id, parse: true, kind: "custom", repeat: "daily", time: "09:00", web: /\b(news|headlines|price|weather|latest|flight|ticket|train)\b/i.test(val) }, 15000);
        adding = { what: "", id: "" };
        toast((made && made.when ? "Set: " + made.when : "Scheduled on your PC") + (made && made.note ? ". " + made.note : "")); inp.value = "";
        refreshTasks();
      } catch (e) { toast((e && e.message) || "Could not create the task."); }
      add.textContent = label; add.disabled = !inp.value.trim();
    };
    row.append(add); pad.append(inp, row); pad.fill = (t) => { inp.value = t; add.disabled = false; inp.focus(); inp.setSelectionRange(t.length, t.length); };
    return pad;
  }
  const IDEAS = [["file", "News headlines", "The main stories, every morning", "Summarise today\u2019s main news headlines every day at 8 am"], ["globe", "Follow a topic", "Only what changed", "Tell me the latest news about  every day at 9 am"], ["next", "Remind me", "A simple nudge", "Remind me to  tomorrow at 9 am"], ["bulb", "Fresh ideas", "New angles each week", "Give me 5 fresh content ideas every Monday at 9 am"]];
  let taskPage = null;
  function paintTasks() {
    if (!taskPage) {
      const off = offBanner(), add = addBox("Describe a task and when, like \u201cevery Monday at 9 am\u201d", "Schedule it"), mine = el("div", "t-list"), ideas = el("div", "t-ideas");
      IDEAS.forEach(([icon, name, sub, text]) => { const b = press("t-idea", () => { tasksPane.scrollTop = 0; add.fill(text); }); b.append(ico(icon, "home-big-ico"), el("b", null, name), el("small", null, sub)); ideas.append(b); });
      tasksPane.replaceChildren(off, add, el("h2", "t-head", "Your tasks"), mine, el("h2", "t-head", "Ideas to start from"), ideas);
      taskPage = { off, mine };
    }
    taskPage.off.hidden = client.isConnected();
    const held = taskPage.mine.contains(document.activeElement) ? document.activeElement.dataset.task : null;
    taskPage.mine.replaceChildren(...(tasks && tasks.length ? taskOrder(tasks).map((t) => { const r = taskRow(t); r.append(ico("chev", "row-go")); return r; })
      : [el("p", "r-empty", tasksError || (tasks ? "No tasks yet. Describe one above." : client.isConnected() ? "Loading your tasks\u2026" : "Your tasks show here once your PC is connected."))]));
    if (held) [...taskPage.mine.children].find((x) => x.dataset.task === held)?.focus({ preventScroll: true });
  }
  const plainText = (t) => String(t || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#{1,6}\s+/gm, "").replace(/^\s*[-*]\s+/gm, "\u2022 ");
  async function openTask(t) {
    if (tellOff()) return;
    const body = el("div", "t-one"), run = el("button", "r-btn is-primary", "Run now"), copyBtn = el("button", "r-btn", "Copy"), acts = el("div", "r-actions"); run.type = copyBtn.type = "button";
    let now = t, loaded = false;
    const draw = () => {
      const [state, text] = taskState(now), top = el("div", "t-state"); top.dataset.state = state;
      const w = el("span", "task-words"); w.append(el("b", null, text), el("small", null, now.when || "")); top.append(ico(state), w);
      const said = plainText(now.lastText);
      body.replaceChildren(top, ...(said ? [el("h4", null, (now.lastOk === false ? "Why it stopped" : "Latest result") + (now.lastAt ? " \u00b7 " + now.lastAt : "")), el("p", "r-reply", said)] : loaded ? [el("p", "r-empty", "No results yet.")] : []));
      copyBtn.hidden = !said || now.lastOk === false; run.disabled = !!now.running; run.textContent = now.running ? "Running\u2026" : "Run now";
    };
    const load = async () => {
      try { const r = await client.call("tasks_list", { id: t.id, seen: true }, 15000), got = ((r && r.tasks) || []).find((x) => x.id === t.id); if (got) now = got; } catch (e) { toast((e && e.message) || "Couldn't load the result."); }
      loaded = true; draw(); refreshTasks();
    };
    copyBtn.onclick = () => copy(now.lastText);
    run.onclick = async () => {
      now = { ...now, running: true }; draw();
      try {
        const out = await client.call("task_run", { id: t.id }, 180000);
        toast(out && out.awaitingApproval ? out.text || "Needs your OK on your PC." : out && out.queued ? "Queued for your PC." : "Task finished on your PC");
      } catch (e) { toast((e && e.message) || "The task failed on your PC."); }
      now = { ...now, running: false }; await load();
    };
    acts.append(run, copyBtn); draw();
    sheet.replaceChildren(sheetHead(t.title), body, acts); sheet.scrollTop = 0; sheetBg.hidden = false;
    load();
  }

  // ---------- Write and chat with Buddy on the PC ----------
  let job = null; // the question being answered; a new object each time, so a stopped or late answer is ignored
  const engineName = () => ({ ondevice: "On-device AI", gemini: "Google Gemini", groq: "Groq", openrouter: "OpenRouter", ollama: "Ollama", lmstudio: "LM Studio", localcustom: "Local server" })[pcStatus && pcStatus.engine] || "";
  const shortTabName = (tab) => {
    if (!tab) return "";
    const raw = String(tab.title || "").trim();
    if (raw && !/^https?:\/\//i.test(raw)) return raw.length > 22 ? raw.slice(0, 21) + "…" : raw;
    try {
      const host = new URL(tab.url || raw).hostname.replace(/^www\./i, "");
      const brand = host.split(".")[0] || host;
      return brand.charAt(0).toUpperCase() + brand.slice(1);
    } catch {
      return "This page";
    }
  };
  const pageKind = () => {
    const t = selectedTab || (pcStatus && pcStatus.activeTab);
    return t ? PAGE[t.kind] || PAGE.page : null;
  };
  const currentTabObj = () => selectedTab || (pcStatus && pcStatus.activeTab) || null;

  // Built once. Redrawing the box while someone types would close the keyboard and lose their place
  const log = el("div", "h-log"); log.setAttribute("role", "log"); log.setAttribute("aria-label", "Chat with Buddy on your PC");
  const form = el("form", "h-form");
  const chips = el("div", "h-chips");
  const box = el("textarea"); box.rows = 1; box.placeholder = "Ask Buddy…"; box.setAttribute("aria-label", "Message to Buddy on your PC");
  const micBtn = el("button", "v-mini-btn"); micBtn.type = "button"; micBtn.setAttribute("aria-label", "Dictate message"); micBtn.title = "Dictate";
  const waveBtn = el("button", "v-mini-btn"); waveBtn.type = "button"; waveBtn.setAttribute("aria-label", "Voice mode"); waveBtn.title = "Voice mode";
  const go = el("button", "send"); go.type = "submit";
  const bar = el("div", "bar"); bar.append(box, micBtn, waveBtn, go);
  form.append(chips, bar);
  chatPane.append(log, form);

  const V = window.SharptVoice;
  let dictating = false;
  const endDictation = () => { if (!dictating) return; dictating = false; V.stopListen(); micBtn.classList.remove("is-rec"); micBtn.innerHTML = V.ICO_MIC; };
  if (V) {
    micBtn.innerHTML = V.ICO_MIC;
    waveBtn.innerHTML = V.ICO_WAVE;
    micBtn.onclick = () => {
      if (dictating) { endDictation(); return; }
      const base = box.value.trim();
      dictating = true;
      micBtn.classList.add("is-rec");
      micBtn.innerHTML = V.ICO_STOP;
      V.startListen({
        continuous: true,
        onInterim: (t) => setBox(base ? base + " " + t : t),
        onFinal: (t) => setBox(base ? base + " " + t : t),
        onError: (msg) => { endDictation(); toast(msg); },
        onEnd: endDictation
      });
    };
    waveBtn.onclick = () => {
      if (!client.isConnected()) { toast("Connect to your PC first."); return; }
      endDictation();
      V.openOverlay(async (spokenText) => {
        const res = await send({ text: spokenText, useTab: useTab && !!pageKind(), tabId: selectedTab ? selectedTab.id : undefined, mode });
        const last = thread[thread.length - 1];
        if (!res && last && last.role === "error") throw new Error(last.text); // voice mode says what went wrong
        return res || "";
      });
    };
  } else {
    micBtn.hidden = true;
    waveBtn.hidden = true;
  }

  const DRAFT_KEY = "sharpt-home-draft";
  try { box.value = sessionStorage.getItem(DRAFT_KEY) || ""; } catch { /* no draft */ }
  const grow = () => { box.style.height = "auto"; box.style.height = Math.min(box.scrollHeight + 2, 140) + "px"; };
  const paintGo = () => {
    go.replaceChildren(svg(job ? "stop" : "up"));
    go.setAttribute("aria-label", job ? "Stop" : "Send"); go.title = job ? "Stop" : "Send";
    go.disabled = !job && (!client.isConnected() || !box.value.trim());
  };
  function setBox(text) {
    box.value = text; try { sessionStorage.setItem(DRAFT_KEY, text); } catch { /* not kept */ }
    grow(); paintGo();
  }
  let seeded = ""; // words a button put in the box. Left untouched, they don't follow you to another page
  const fill = (text) => { setBox(text); seeded = text; try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* not kept */ } box.focus(); box.setSelectionRange(text.length, text.length); };
  box.addEventListener("input", () => setBox(box.value));
  // Enter sends with a real keyboard; on a touch keyboard it starts a new line, like Drop
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (job) { stop(); return; }
    const text = box.value.trim();
    if (!text || !client.isConnected()) return;
    endDictation(); // or the next words heard would put the sent text back
    setBox("");
    const made = start === "prompt" && !mode ? promptText(text) : "";
    send({ text: made || text, shown: made ? text : undefined, label: made ? (PROMPT.from === "idea" ? "New prompt" : "Better prompt") + " \u00b7 " + PROMPT.type : "", useTab: useTab && !!pageKind(), tabId: selectedTab ? selectedTab.id : undefined, mode });
    if (mode && mode.type === "plan") mode = null; // a skill stays on: it often asks for details first
    paintChips();
  });

  // One id per request, kept when it is sent again: the PC then runs it once and gives the same answer
  const newId = (kind) => kind + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);

  function newChat() {
    if (job) stop();
    putAway(); start = "write"; mode = null; useTab = false; selectedTab = null; paintChat();
  }
  // From Home or the Library: a page for a new chat. The last chat stays as it is until something is sent
  function openWrite(kind, text) {
    if (job) { toast("Buddy is still answering. Tap Stop to start something new."); setTab("chat"); return false; }
    start = kind || "write"; mode = null;
    setTab("chat"); log.scrollTop = 0;
    if (text) fill(text);
    else if (seeded && box.value === seeded) setBox("");
    return true;
  }
  function openChat() { if (thread.length) start = ""; setTab("chat"); log.scrollTop = log.scrollHeight; }
  // The words sent for the AI prompt page
  function promptText(text) {
    const what = { Text: "a chat assistant", Image: "an image generator", Video: "a video generator", Audio: "a music or voice generator", Code: "a coding assistant", UI: "a UI design tool" }[PROMPT.type];
    const how = PROMPT.detail === "Short" ? "Keep it short." : PROMPT.detail === "Detailed" ? "Make it detailed." : "";
    return (PROMPT.from === "idea" ? "Write one ready-to-paste AI prompt for " + what + " from my idea. " : "Improve my rough AI prompt for " + what + ". ") + how + (how ? " " : "") + "Answer with the prompt only.\n\n" + (PROMPT.from === "idea" ? "My idea: " : "My rough prompt: ") + text;
  }
  function stop() { if (!job) return; job = null; client.call("ask_stop", {}, 5000).catch(() => {}); paintChat(); }

  // req: { text, useTab, mode, taskId }. again: the question is already in the chat
  async function send(req, again) {
    if (job) return;
    if (!client.isConnected()) { toast("Not connected to your PC."); return; }
    if (start) { putAway(); start = ""; } // this is the new chat
    const mine = job = {};
    // Only questions that got an answer count as what was said before
    const history = [];
    thread.forEach((m, i) => { if (m.role === "assistant" && thread[i - 1]?.role === "user") history.push({ role: "user", text: thread[i - 1].text }, { role: "assistant", text: m.text }); });
    if (!again) {
      const page = req.useTab && (selectedTab || (pcStatus && pcStatus.activeTab));
      const note = req.mode ? (req.mode.type === "plan" ? "Plan a goal" : "Skill: " + req.mode.title) : page ? "With " + shortTabName(page) : req.label || "";
      thread.push({ role: "user", text: req.shown || req.text, note });
      keepThread();
    }
    paintChat(true);
    let out;
    try {
      const taskId = req.taskId = req.taskId || newId("t");
      if (req.mode && req.mode.type === "plan") {
        const plan = await client.call("agent_plan", { goal: req.text, taskId }, 180000);
        const steps = (plan.steps || []).map((s, i) => (i + 1) + ". " + s.label + (s.instruction ? ": " + s.instruction : "") + (s.risk === "approve" ? " (asks you on the PC first)" : ""));
        out = { role: "assistant", text: steps.join("\n") + (plan.leftOut && plan.leftOut.length ? "\n\nLeft out: " + plan.leftOut.join("; ") : "") };
      } else {
        const res = await client.call("ask", { prompt: req.text, taskId, useTab: !!req.useTab, tabId: req.useTab ? (req.tabId || (selectedTab ? selectedTab.id : undefined)) : undefined, history: history.slice(-12), skillId: req.mode ? req.mode.id : undefined }, 180000);
        out = { role: "assistant", text: res.text, followUps: Array.isArray(res.followUps) ? res.followUps : undefined };
      }
    } catch (err) {
      out = { role: "error", text: (err && err.message) || "Couldn't reach Buddy on your PC.", req };
    }
    if (job !== mine) return "";
    job = null;
    thread.push(out);
    keepThread(); paintChat(true);
    return out.role === "assistant" ? out.text : "";
  }
  function retry(m) { thread = thread.filter((x) => x !== m); send(m.req, true); }

  const small = (text, fn) => { const b = el("button", null, text); b.type = "button"; b.onclick = fn; return b; };
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast("Copied"); } catch { toast("Couldn't copy. Press and hold the text instead."); }
  }
  function bubble(m, i) {
    const n = el("div", "msg" + (m.role === "user" ? " out" : m.role === "error" ? " h-error" : ""));
    if (m.note) n.append(el("small", null, m.note));
    n.append(el("p", "h-text", m.text));
    const acts = el("div", "meta");
    if (m.role === "assistant") {
      if (V && V.canSpeak()) {
        const spk = small("Listen", () => {
          if (V.isSpeaking()) { V.stopSpeaking(); spk.textContent = "Listen"; return; }
          spk.textContent = "Stop";
          V.speak(m.text, (st) => { if (st === "idle") spk.textContent = "Listen"; });
        });
        acts.append(spk);
      }
      acts.append(small("Copy", () => copy(m.text)), small("Save", async () => {
        const asked = thread[i - 1] ? thread[i - 1].text : "";
        try { await client.call("library_save", { title: asked.slice(0, 60) || "From my phone", text: m.text }); toast("Saved to your PC Library"); }
        catch (e) { toast(e.message); }
      }), small("Send to Drop", () => { client.sendText(m.text); toast("Sent to Drop"); }));
      n.append(acts);
    } else if (m.role === "error" && m.req && i === thread.length - 1) { acts.append(small("Try again", () => retry(m))); n.append(acts); }
    return n;
  }

  // Quick capture: a note or link goes to the Library on the PC. Built once, so a redraw never clears what is being typed
  const cap = el("section", "r-card h-cap"), capBox = el("textarea", "r-textarea"), capSave = el("button", "r-btn is-primary", "Save to PC"), capFile = el("button", "r-btn", "Photo or file");
  {
    const head = el("h3", null, "Quick capture"), row = el("div", "r-actions");
    cap.setAttribute("aria-label", "Quick capture"); capBox.rows = 2; capBox.placeholder = "Note, link or something to follow up"; capBox.setAttribute("aria-label", "Note or link to save on your PC");
    capSave.type = capFile.type = "button"; capSave.disabled = true;
    capBox.addEventListener("input", () => { capSave.disabled = !capBox.value.trim(); });
    capSave.onclick = () => capture(); capFile.onclick = () => { sheetBg.hidden = true; setTab("drop"); setTimeout(() => document.getElementById("attach").click(), 120); };
    row.append(capSave, capFile); cap.append(head, capBox, row);
  }
  let capturing = false;
  async function capture() {
    const text = capBox.value.trim();
    if (!text || capturing) { if (!text) sync.synced("capture"); return; }
    capturing = true; capSave.disabled = true; capSave.textContent = "Saving\u2026";
    try {
      await client.call("library_save", { text }, 15000);
      if (capBox.value.trim() === text) capBox.value = "";
      sync.synced("capture"); toast("Saved to your PC Library"); if (cap.isConnected) sheetBg.hidden = true;
    } catch (e) { sync.failed("capture", "Your note isn't saved yet", e, capture); } // the words stay in the box
    capturing = false; capSave.textContent = "Save to PC"; capSave.disabled = !capBox.value.trim();
  }

  function openCapture() {
    sheet.replaceChildren(sheetHead("Capture"), cap); sheet.scrollTop = 0; sheetBg.hidden = false; capBox.focus();
  }

  const list = (rows, pick) => {
    const card = el("div", "r-card");
    rows.forEach(([name, text, icon]) => { const b = el("button", "r-row"); b.type = "button"; b.append(svg(icon), el("span", null, name)); b.onclick = () => pick(text); card.append(b); });
    return card;
  };
  const choices = (title, items, now, pick) => {
    const sec = el("div", "w-sec"), row = el("div", "w-chips"); row.setAttribute("role", "group"); row.setAttribute("aria-label", title);
    items.forEach((x) => { const [value, name] = Array.isArray(x) ? x : [x, x], b = el("button", "r-pill", name); b.type = "button"; b.setAttribute("aria-pressed", String(value === now)); b.onclick = () => pick(value); row.append(b); });
    sec.append(el("h2", null, title), row); return sec;
  };
  // What to start with, one page for writing and one for prompts, as in the side panel
  function starters() {
    const wrap = el("div", "h-start");
    if (pcStatus && !pcStatus.engine) wrap.append(el("p", "h-sub", "Set up an AI engine in Buddy on your PC first."));
    if (start === "prompt") {
      const set = (k) => (v) => { PROMPT[k] = v; paintLog(); paintChips(); };
      const card = el("div", "r-card w-opts");
      card.append(choices("What is the prompt for?", ["Text", "Image", "Video", "Audio", "Code", "UI"], PROMPT.type, set("type")),
        choices("Start from", [["idea", "An idea"], ["rough", "A rough prompt"]], PROMPT.from, set("from")),
        choices("How much detail?", ["Short", "Standard", "Detailed"], PROMPT.detail, set("detail")));
      wrap.append(el("p", "h-sub", "Pick the options, then describe it below."), card);
      return wrap;
    }
    wrap.append(el("p", "h-sub", "Pick what you need, or paste your text below."));
    const tabs = el("div", "r-cat-tabs"), cat = CATS.find((c) => c.id === allCat) || CATS[0], card = el("div", "r-card");
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Kinds of writing");
    CATS.forEach((c) => {
      const b = el("button", "r-cat-tab"); b.type = "button"; b.setAttribute("aria-pressed", String(cat === c)); b.setAttribute("aria-label", c.label); b.title = c.label;
      b.append(svg(c.icon)); b.onclick = () => { allCat = c.id; paintLog(); log.querySelector('.r-cat-tab[aria-pressed="true"]').focus({ preventScroll: true }); };
      tabs.append(b);
    });
    card.append(tabs, el("div", "r-head-lbl", cat.label), ...list(cat.rows.map(([n, t]) => [n, t, cat.icon]), (text) => {
      if (text === "__PLAN__") { mode = { type: "plan" }; paintChips(); box.focus(); } else fill(text);
    }).children);
    wrap.append(card);
    const chats = thread.length ? [thread, ...older] : older;
    if (chats.length) wrap.append(el("div", "r-head-lbl h-lbl", "Earlier chats on this phone"), list(chats.map((t) => [chatName(t), t, "chat"]), (t) => {
      if (t !== thread) { older = older.filter((x) => x !== t); putAway(); thread = t; keepOlder(); keepThread(); }
      openChat();
    }));
    return wrap;
  }

  function paintLog(toEnd) {
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80, was = log.scrollTop;
    log.replaceChildren();
    if (!client.isConnected()) {
      const off = el("div", "r-banner is-off"), m = el("div", "r-banner-meta"), b = el("button", "r-btn is-sm is-primary", "Connect"); b.type = "button"; b.onclick = () => setTab("drop");
      m.append(el("strong", null, "Not connected to your PC"), el("span", null, "On your PC, open Buddy, then Phone."));
      off.append(m, b); log.append(off);
    }
    if ((start || !thread.length) && !job) { log.append(starters()); log.scrollTop = was; return; }
    thread.forEach((m, i) => log.append(bubble(m, i)));
    if (job) {
      const w = el("div", "msg h-wait"); w.setAttribute("aria-label", "Buddy is working on it"); w.append(el("i"), el("i"), el("i")); log.append(w);
    } else if (client.isConnected() && thread[thread.length - 1].role === "assistant") {
      const last = thread[thread.length - 1];
      const prevUser = thread[thread.length - 2]?.role === "user" ? thread[thread.length - 2].text : "";
      const list = (last.followUps && last.followUps.length)
        ? last.followUps.map((x) => [x.label, x.text])
        : smartFollowUps(prevUser, last.text);
      const t = el("div", "r-tabs h-tweaks");
      list.forEach(([name, text]) => {
        const b = el("button", "r-pill", name); b.type = "button";
        // Keep "This page" / selected PC tab attached when active so follow-ups can pull deeper details!
        b.onclick = () => send({ text, useTab: useTab && !!pageKind(), tabId: selectedTab ? selectedTab.id : undefined });
        t.append(b);
      });
      log.append(t);
    }
    if (toEnd) { // a long answer is read from its start, so it stops at the question above it
      const asked = [...log.querySelectorAll(".msg.out")].pop();
      log.scrollTop = asked ? Math.min(asked.offsetTop - 8, log.scrollHeight) : log.scrollHeight;
    } else log.scrollTop = near ? log.scrollHeight : was;
  }

  async function pickEngine() {
    if (!client.isConnected()) { toast("Connect to your PC first"); return; }
    sheet.replaceChildren();
    sheetBg.hidden = false;
    const head = el("div", "r-sheet-head"), x = el("button", "r-btn is-sm", "Close");
    x.type = "button"; x.onclick = () => { sheetBg.hidden = true; };
    head.append(el("h3", null, "Switch PC AI engine"), x);
    sheet.append(head, el("p", "r-empty", "Loading engines from your PC…"));
    try {
      const res = await client.call("engines_list", {});
      const list = (res && Array.isArray(res.engines)) ? res.engines : [];
      const active = (res && res.active) || "";
      sheet.replaceChildren(head);
      if (!list.length) { sheet.append(el("p", "r-empty", "No AI engines found on your PC.")); return; }
      const card = el("div", "r-card");
      list.forEach((eng) => {
        const isAct = eng.id === active;
        const row = el("button", "r-row"); row.type = "button";
        const meta = el("div", "r-row-meta");
        meta.append(el("strong", null, eng.label), el("span", null, eng.local ? "Runs on your PC" : "Cloud API"));
        row.append(svg("spark"), meta, el("span", "r-badge", isAct ? "Active" : "Use"));
        row.onclick = async () => {
          try {
            const sw = await client.call("engine_set", { engine: eng.id });
            if (pcStatus) pcStatus.engine = sw.engine || eng.id;
            sheetBg.hidden = true;
            paintChips();
            toast("Switched AI to " + (sw.label || eng.label));
            refreshStatus();
          } catch (e) { toast((e && e.message) || "Could not switch engine."); }
        };
        card.append(row);
      });
      sheet.append(card);
    } catch (e) {
      sheet.replaceChildren(head, el("p", "r-empty", (e && e.message) || "Could not load engines."));
    }
  }

  function paintChips() {
    paintTitle(); chips.replaceChildren();
    const chatting = job || (thread.length && !start);
    if (chatting) { const b = el("button", "r-pill"); b.type = "button"; b.append(svg("fresh"), el("span", null, "New chat")); b.onclick = newChat; chips.append(b); }
    // While a chat is open it covers Home, so the string is one tap away
    if (chatting && str && str.ready()) {
      const n = str.count(), b = el("button", "r-pill"); b.type = "button";
      b.append(svg("bell"), el("span", null, n ? "Today " + n : "Today")); b.setAttribute("aria-label", n ? "Today, " + n + " to do" : "Today");
      b.onclick = str.openToday; chips.append(b);
    }
    if (chatting && hub && hub.count()) {
      const n = hub.count(), b = el("button", "r-pill"); b.type = "button";
      b.append(svg("bell"), el("span", null, "Needs your OK " + n)); b.setAttribute("aria-label", n + " need your OK");
      b.onclick = hub.openSheet; chips.append(b);
    }
    const page = pageKind(), curTab = currentTabObj();
    if (page && curTab) {
      const lbl = selectedTab ? shortTabName(curTab) : "This " + page.name;
      const b = el("button", "r-pill"); b.type = "button"; b.setAttribute("aria-pressed", String(useTab)); b.title = curTab.title;
      b.append(svg(page.icon), el("span", null, lbl));
      b.onclick = () => { useTab = !useTab; paintChips(); };
      chips.append(b);
    }
    const tabsBtn = el("button", "r-pill"); tabsBtn.type = "button";
    tabsBtn.append(svg("globe"), el("span", null, "Tabs / Link"));
    tabsBtn.onclick = pickTab;
    chips.append(tabsBtn);
    const engBtn = el("button", "r-pill"); engBtn.type = "button";
    engBtn.append(svg("spark"), el("span", null, (pcStatus && pcStatus.engine) ? ("AI: " + pcStatus.engine) : "AI engine"));
    engBtn.onclick = pickEngine;
    chips.append(engBtn);
    if (mode) {
      const name = mode.type === "plan" ? "Plan a goal" : mode.title;
      const b = el("button", "r-pill"); b.type = "button"; b.setAttribute("aria-pressed", "true"); b.setAttribute("aria-label", "Remove " + name);
      b.append(svg(mode.type === "plan" ? "compass" : "spark"), el("span", null, name), svg("close")); b.onclick = () => { mode = null; paintChips(); };
      chips.append(b);
    } else if (!pcStatus || !pcStatus.counts || pcStatus.counts.skills) {
      const b = el("button", "r-pill"); b.type = "button"; b.append(svg("spark"), el("span", null, "Skills")); b.onclick = pickSkill;
      chips.append(b);
    }
    chips.hidden = !client.isConnected();
    box.placeholder = mode ? (mode.type === "plan" ? "What do you want to get done?" : "Details for " + mode.title + "…") : useTab && page ? "Ask about " + (selectedTab ? shortTabName(curTab) : "this " + page.name) + "…" : start === "prompt" ? (PROMPT.from === "idea" ? "Describe your idea…" : "Paste your rough prompt…") : start ? "Type or paste your text…" : "Ask Buddy…";
  }

  // Pick any open PC tab or open a link straight on PC to ask tab-related questions
  async function pickTab() {
    sheet.replaceChildren(el("p", "r-empty", "Loading PC tabs…"));
    sheetBg.hidden = false;
    const head = el("div", "r-sheet-head"), x = el("button", "r-btn is-sm", "Close"); x.type = "button"; x.onclick = () => { sheetBg.hidden = true; };
    head.append(el("h3", null, "PC tabs & links"), x);

    const openCard = el("div", "r-card"); const openPad = el("div", "r-pad");
    const linkRow = el("div", "r-search-row");
    const urlInp = el("input", "r-input"); urlInp.type = "url"; urlInp.placeholder = "Open link on PC (e.g. github.com/…)";
    const openBtn = el("button", "r-btn is-primary is-sm", "Open & ask"); openBtn.type = "button";
    openBtn.onclick = async () => {
      const raw = urlInp.value.trim();
      if (!raw) return;
      openBtn.disabled = true; openBtn.textContent = "Opening…";
      try {
        const res = await client.call("open_tab", { url: raw, activate: true }, 15000);
        selectedTab = { id: res.id, title: res.title || res.url, url: res.url, kind: res.kind || "page" };
        useTab = true;
        sheetBg.hidden = true;
        toast("Opened on PC");
        if (activeTab !== "chat") setTab("chat"); else paintChat();
        box.focus();
      } catch (err) {
        toast((err && err.message) || "Could not open link on PC.");
      } finally {
        openBtn.disabled = false; openBtn.textContent = "Open & ask";
      }
    };
    linkRow.append(urlInp, openBtn);
    openPad.append(linkRow);
    openCard.append(openPad);

    const quickActs = el("div", "r-actions");
    const actUse = el("button", "r-btn is-sm", "Follow active tab"); actUse.type = "button";
    actUse.onclick = () => { selectedTab = null; useTab = !!pcStatus?.activeTab; sheetBg.hidden = true; paintChat(); };
    const actOff = el("button", "r-btn is-sm", "No tab attached"); actOff.type = "button";
    actOff.onclick = () => { selectedTab = null; useTab = false; sheetBg.hidden = true; paintChat(); };
    quickActs.append(actUse, actOff);

    const listWrap = el("div", "r-card");
    try {
      const res = await client.call("tabs_list", {}, 15000);
      const tabs = res.tabs || [];
      if (!tabs.length) {
        listWrap.append(el("p", "r-empty", "No web tabs open on your PC right now."));
      } else {
        tabs.forEach((t) => {
          const row = el("div", "r-row");
          const left = el("button", "r-row-meta"); left.type = "button";
          left.style.cssText = "border:0;background:transparent;color:inherit;text-align:left;padding:0;cursor:pointer;display:flex;flex-direction:column;gap:2px;flex:1;min-width:0;";
          left.append(el("strong", null, t.title || t.url), el("span", null, (t.url || "").replace(/^https?:\/\/(?:www\.)?/i, "").slice(0, 60)));
          left.onclick = () => {
            selectedTab = { id: t.id, title: t.title || t.url, url: t.url, kind: t.kind || "page" };
            useTab = true;
            sheetBg.hidden = true;
            toast("Tab attached: " + selectedTab.title.slice(0, 32));
            if (activeTab !== "chat") setTab("chat"); else paintChat();
          };
          const focusBtn = el("button", "r-btn is-sm", t.active ? "Active" : "Focus"); focusBtn.type = "button";
          focusBtn.onclick = async (e) => {
            e.stopPropagation();
            try { await client.call("switch_tab", { tabId: t.id }, 10000); toast("Switched PC to this tab"); refreshStatus(); }
            catch (err) { toast(err.message); }
          };
          row.append(svg(t.kind === "video" ? "video" : t.kind === "mail" ? "mail" : "globe"), left, focusBtn);
          listWrap.append(row);
        });
      }
      const note = res.needsTabsPerm ? el("p", "r-empty", "Tip: In Buddy on your PC, open Tabs → Show my tabs once to list all open tabs here.") : null;
      sheet.replaceChildren(head, openCard, quickActs, listWrap, ...(note ? [note] : []));
    } catch (e) {
      sheet.replaceChildren(head, openCard, quickActs, el("p", "r-empty", e.message));
    }
  }
  // ---------- Agent: one question at a time, then a check, then it runs on the PC ----------
  const JOBS = [
    { id: "morning", icon: "bulb", name: "Morning Kickoff", sub: "Focus brief and top 3 priorities", q: "What are your top 1\u20132 priorities today?", chips: ["Finish active work", "Clear inbox & replies", "Plan the week"] },
    { id: "triage", icon: "mail", name: "Triage & Reply", sub: "Key points and a draft reply", q: "What do you want to decide or reply?", chips: ["Confirm / Agree", "Ask for details", "Reschedule", "Polite decline"] },
    { id: "wrap", icon: "done", name: "End-of-Day Wrap", sub: "Recap and tomorrow\u2019s plan", q: "What did you work on or finish today?", chips: ["Summarise open tab", "List tomorrow top 3", "Draft status update"] },
    { id: "research", icon: "layers", name: "Research & Plan", sub: "Takeaways and a checklist", q: "What should I research and plan?", chips: ["Product / feature plan", "Compare 2+ options", "Learn a topic fast", "Project roadmap"] },
    { id: "goal", icon: "agent", name: "Something else", sub: "Say the goal, get the steps", q: "What do you want to get done?", chips: [] }
  ];
  let agentStep = 1, agentJob = null, agentNote = "", agentPage = false, appsCard = null, agentMore = null;

  async function runSwarm(routineId, label, note) {
    if (job) { toast("Wait for the current reply or tap Stop first."); return; }
    if (!openWrite("write")) return;
    putAway(); start = "";
    const withTab = agentPage && !!pageKind();
    thread.push({ role: "user", text: note ? label + ": " + note : label, note: "Agent on your PC" });
    const mine = job = {};
    keepThread(); paintChat(true);
    try {
      const res = await client.call("swarm_run", { taskId: newId("sw"), routineId, note: note || "", clarified: true, hasTab: withTab, useTab: withTab, tabId: withTab && selectedTab ? selectedTab.id : undefined }, 180000);
      if (job !== mine) return;
      if (res && res.needsClarification) thread.push({ role: "assistant", text: res.reason || "Tell me a bit more about what you need first, so I don\u2019t guess." });
      else thread.push({ role: "assistant", text: (res && res.text) || "Done.", note: res && res.followUpAction ? "To approve on your PC: " + res.followUpAction : "" });
    } catch (e) {
      if (job !== mine) return;
      thread.push({ role: "error", text: (e && e.message) || "That didn't finish on your PC." });
    }
    job = null; keepThread(); paintChat(true); repaint();
  }
  function runAgent() {
    const j = agentJob, note = agentNote.trim();
    if (tellOff()) return;
    if (job) { toast("Wait for the current reply or tap Stop first."); return; }
    agentStep = 1; agentNote = "";
    if (j.id !== "goal") { runSwarm(j.id, j.name, note); return; }
    if (openWrite("write")) send({ text: note, mode: { type: "plan" } });
  }

  function openAgent(focus) {
    const j = agentJob; if (!j) agentStep = 1;
    const out = [], head = el("div", "ag-head"), bar = el("div", "ag-bar"), fillBar = el("i"), q = el("h2", "ag-q", agentStep === 1 ? "What do you need done?" : agentStep === 2 ? j.q : "Check before I start");
    if (!client.isConnected()) out.push(offBanner());
    fillBar.style.width = Math.round(agentStep / 3 * 100) + "%"; bar.append(fillBar); bar.setAttribute("aria-hidden", "true"); q.tabIndex = -1;
    head.append(bar, el("p", "ag-count", "Step " + agentStep + " of 3"), q); out.push(head);
    const foot = el("div", "ag-foot"), back = el("button", "r-btn", "Previous"), next = el("button", "r-btn is-primary", agentStep === 3 ? "Start" : "Next"); back.type = next.type = "button";
    back.onclick = () => { agentStep--; openAgent(true); };
    if (agentStep === 1) {
      const card = el("div", "r-card");
      JOBS.forEach((x) => { const b = press("r-row", () => { if (agentJob !== x) agentNote = ""; agentJob = x; agentStep = 2; openAgent(true); }), m = el("div", "r-row-meta"); m.append(el("strong", null, x.name), el("span", null, x.sub)); b.append(ico(x.icon, "home-big-ico"), m, ico("chev", "row-go")); card.append(b); });
      out.push(card);
      if (!agentMore) agentMore = [...(hub ? [hub.view("goals")] : []), el("div", "r-head-lbl h-lbl", "Open an app on your PC"), appsCard = el("div", "r-card")];
      out.push(...agentMore); loadApps();
    } else if (agentStep === 2) {
      const inp = el("textarea", "r-textarea"); inp.rows = 4; inp.value = agentNote; inp.placeholder = "Type it in your own words"; inp.setAttribute("aria-label", j.q);
      const check = () => { next.disabled = !agentNote.trim(); };
      inp.oninput = () => { agentNote = inp.value; check(); };
      if (j.chips.length) { const row = el("div", "w-chips"); j.chips.forEach((c) => { const b = press("r-pill", () => { inp.value = agentNote = c; check(); }); b.textContent = c; row.append(b); }); out.push(row); }
      check(); next.onclick = () => { agentStep = 3; openAgent(true); };
      out.push(inp); foot.append(back, next); out.push(foot);
    } else {
      const card = el("div", "r-card"), edit = (name, value, step) => { const b = press("r-row", () => { agentStep = step; openAgent(true); }), m = el("div", "r-row-meta is-long"); m.append(el("span", null, name), el("strong", null, value)); b.append(m, el("span", "ag-edit", "Edit")); card.append(b); };
      edit("Job", j.name, 1); edit(j.q, agentNote.trim(), 2);
      const tab = currentTabObj();
      if (j.id !== "goal" && tab && pageKind()) {
        const l = el("label", "r-row ag-tick"), m = el("div", "r-row-meta"), c = el("input"); c.type = "checkbox"; c.checked = agentPage; c.onchange = () => { agentPage = c.checked; };
        m.append(el("strong", null, "Use the page open on your PC"), el("span", null, tab.title)); l.append(m, c); card.append(l);
      }
      out.push(card, el("p", "h-sub", "Buddy works on this on your PC and shows the result here. Nothing is sent to anyone."));
      next.onclick = runAgent; foot.append(back, next); out.push(foot);
    }
    agentPane.replaceChildren(...out); agentPane.scrollTop = 0;
    if (focus) q.focus({ preventScroll: true });
  }
  async function loadApps() {
    const card = appsCard; if (!card) return;
    if (!client.isConnected()) { card.replaceChildren(el("p", "r-empty", "Apps show here once your PC is connected.")); return; }
    if (!card.children.length) card.append(el("p", "r-empty", "Loading apps\u2026"));
    let apps;
    try { apps = ((await client.call("apps_list", {}, 15000)) || {}).apps || []; } catch (e) { card.replaceChildren(el("p", "r-empty", (e && e.message) || "Could not load apps.")); return; }
    card.replaceChildren(...(apps.length ? apps.map((app) => {
      const row = el("div", "r-row"), m = el("div", "r-row-meta"), ob = el("button", "r-btn is-sm", "Open"); ob.type = "button";
      m.append(el("strong", null, app.name), el("span", null, app.does));
      ob.onclick = async () => {
        ob.disabled = true; ob.textContent = "Opening\u2026";
        try {
          const opened = await client.call("open_tab", { url: app.url, activate: true }, 15000);
          if (openWrite("write", "Check availability, prices, timings, and sold-out status on this " + app.name + " page. Do not guess missing details.")) {
            selectedTab = { id: opened.id, title: app.name, url: opened.url, kind: "page" }; useTab = true; paintChips();
            toast("Opened " + app.name + " on your PC. Tap Send to check it");
          }
        } catch (err) { toast((err && err.message) || "Could not open the app on your PC."); }
        ob.disabled = false; ob.textContent = "Open";
      };
      row.append(ico("globe", "home-big-ico"), m, ob); return row;
    }) : [el("p", "r-empty", "No apps available from your PC.")]));
  }

  function useSkill(it) { sheetBg.hidden = true; if (activeTab !== "chat" && !openWrite("write")) return; mode = { type: "skill", id: it.id, title: it.title }; paintChips(); box.focus(); }
  async function pickSkill() {
    sheet.replaceChildren(el("p", "r-empty", "Loading your skills…"));
    sheetBg.hidden = false;
    const head = el("div", "r-sheet-head"), x = el("button", "r-btn is-sm", "Close"); x.type = "button"; x.onclick = () => { sheetBg.hidden = true; };
    head.append(el("h3", null, "Use a skill"), x);
    let body;
    try {
      const items = (await client.call("library_list", { group: "skills" }, 15000)).items || [];
      body = el("div", items.length ? "r-card" : "r-empty", items.length ? null : "No skills yet. Create one in Buddy on your PC.");
      items.forEach((it) => {
        const b = el("button", "r-row"), m = el("div", "r-row-meta"); b.type = "button";
        m.append(el("strong", null, it.title), el("span", null, String(it.preview || "").replace(/^When to use:\s*/i, ""))); b.append(svg("spark"), m); b.onclick = () => useSkill(it); body.append(b);
      });
    } catch (e) { body = el("p", "r-empty", e.message); }
    sheet.replaceChildren(head, body);
  }

  function paintChat(toEnd) { paintLog(toEnd); paintChips(); paintGo(); grow(); }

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
        const opAsk = el("button", "r-btn is-sm is-primary", "Open & ask"); opAsk.type = "button";
        opAsk.onclick = async () => {
          try {
            const res = await client.call("open_tab", { url: full.url, activate: true }, 15000);
            selectedTab = { id: res.id, title: full.title || res.title || full.url, url: res.url, kind: res.kind || "page" };
            useTab = true;
            sheetBg.hidden = true;
            toast("Opened on PC");
            openWrite("write");
            box.focus();
          } catch (e) { toast(e.message); }
        };
        const op = el("button", "r-btn is-sm", "Open on PC"); op.type = "button";
        op.onclick = async () => { try { await client.call("open_tab", { url: full.url }); toast("Opened on PC"); } catch (e) { toast(e.message); } };
        acts.append(opAsk, op);
      }
      if (full.group === "prompts" || full.group === "skills") {
        const use = el("button", "r-btn is-sm is-primary", "Use it"); use.type = "button";
        use.onclick = () => { if (full.group === "skills") { useSkill(full); return; } sheetBg.hidden = true; openWrite("write", full.text || full.title); };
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
    const online = client.isConnected();
    [...libPane.children].forEach((n) => { if (!online || n !== searchRow) n.remove(); });
    if (!online) {
      const b = el("div", "r-banner is-off");
      const m = el("div", "r-banner-meta");
      m.append(el("strong", null, "Not connected to Buddy PC"), el("span", null, "Pair in Drop to browse & save to your PC Library."));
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

    const pills = el("div", "lib-tiles"); pills.setAttribute("role", "group"); pills.setAttribute("aria-label", "Show");
    [["all", "All"], ["saved", "Saved"], ["skills", "Skills"], ["prompts", "Prompts"], ["projects", "Projects"], ["chats", "Chats"]].forEach(([id, lbl]) => {
      const b = el("button", "lib-tile"); b.type = "button"; b.dataset.group = id;
      b.append(el("i"), el("b", null, String(libCounts[id] || 0)), el("span", null, lbl));
      b.setAttribute("aria-pressed", String(libGroup === id));
      b.onclick = () => { libGroup = id; refreshLibrary(); };
      pills.append(b);
    });
    libPane.append(pills);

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

  let linked = false, paired = false;
  try { paired = !!localStorage.getItem("drop-host"); } catch { /* not kept */ }
  setTimeout(() => { if (paired && !linked && !client.isConnected()) sync.drop(); }, 10000); // opened, and the PC never answered
  client.onConn((ready) => {
    if (ready) linked = true; else if (linked) sync.drop();
    sync.conn(ready);
    if (activeTab === "home") { paintBento(); if (ready) refreshStatus(); }
    if (activeTab === "chat") { paintChat(); if (ready) refreshStatus(); }
    if (activeTab === "agent") openAgent();
    if (activeTab === "tasks") { paintTasks(); if (ready) refreshTasks(); }
    if (activeTab === "library") { renderLibrary(); if (ready) refreshLibrary(); }
  });
  addEventListener("sharpt-manual-refresh", () => {
    if (client.isConnected()) {
      refreshStatus();
      if (activeTab === "agent") loadApps();
      if (activeTab === "library") refreshLibrary();
    } else repaint();
  });

  // Always opens on Home, like the side panel; a new phone opens on Drop, where pairing starts
  let first = "drop";
  try { if (localStorage.getItem("drop-host") || client.isConnected()) first = "home"; } catch { /* Drop */ }
  try { history.replaceState(null, ""); } catch { /* fine */ }
  showRoom(first);
})();
