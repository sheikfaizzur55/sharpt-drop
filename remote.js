// Buddy Drop Remote (Phone side): Home, Agent and Library interacting live with Buddy PC over the paired PeerJS connection.
(() => {
  "use strict";
  const client = window.SharptDropClient;
  const homePane = document.getElementById("remoteHome");
  const libPane = document.getElementById("remoteLibrary");
  const agentPane = document.getElementById("remoteAgent");
  if (!client || !homePane || !libPane || !agentPane) return;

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
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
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
  let mode = null; // what the next message is for: { type: "skill", id, title } or { type: "plan" }

  // The chat with the PC. Kept on this phone only, until New chat or Settings > Clear
  const CHAT_KEY = "sharpt-home-chat";
  const KEEP = 40;
  let thread = []; // { role: "user"|"assistant"|"error", text, note, req }
  try { thread = (JSON.parse(localStorage.getItem(CHAT_KEY)) || []).filter((m) => m && typeof m.text === "string"); } catch { /* start empty */ }
  const keepThread = () => { try { if (thread.length) localStorage.setItem(CHAT_KEY, JSON.stringify(thread.slice(-KEEP))); else localStorage.removeItem(CHAT_KEY); } catch { /* full or blocked: the chat still works */ } };
  addEventListener("message", (e) => { if (e.origin === location.origin && e.data?.sharptCleared === "all") newChat(); });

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
    onChange: () => { if (activeTab === "home") paintChips(); }
  }) : null;

  // Approvals and goals from the Hub on the PC (hub.js)
  const hub = window.BuddyPhoneHub ? window.BuddyPhoneHub({
    client, toast, failed: sync.failed, synced: sync.synced,
    openSheet: (...nodes) => { sheet.replaceChildren(...nodes); sheet.scrollTop = 0; sheetBg.hidden = false; },
    closeSheet: () => { sheetBg.hidden = true; },
    onChange: () => { if (activeTab === "home") paintChips(); }
  }) : null;

  function setTab(name) {
    activeTab = name;
    document.body.dataset.rtab = name;
    try { localStorage.setItem("sharpt-tab", name); } catch { /* not kept */ }
    navBtns.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.rtab === name)));
    sync.paint();
    if (name === "home") { paintHome(); refreshStatus(); }
    if (name === "agent") openAgentHub();
    if (name === "library") { renderLibrary(); refreshLibrary(); }
  }
  navBtns.forEach((b) => b.addEventListener("click", () => setTab(b.dataset.rtab)));
  document.getElementById("openLibrary")?.addEventListener("click", () => setTab("library")); // in the More options menu

  async function refreshStatus() {
    if (!client.isConnected()) return;
    if (str) str.refresh();
    if (hub) hub.refresh();
    try { pcStatus = await client.call("status", {}, 12000); sync.synced("status"); if (activeTab === "home") paintHome(); }
    catch (e) { sync.failed("status", "Couldn't sync with your PC", e, refreshStatus); } // the old status stays
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && activeTab === "home") refreshStatus(); });

  // ---------- Home: a chat with Buddy on the PC ----------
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
  homePane.append(log, form);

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
  const fill = (text) => { setBox(text); box.focus(); box.setSelectionRange(text.length, text.length); };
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
    send({ text, useTab: useTab && !!pageKind(), tabId: selectedTab ? selectedTab.id : undefined, mode });
    if (mode && mode.type === "plan") mode = null; // a skill stays on: it often asks for details first
    paintChips();
  });

  // One id per request, kept when it is sent again: the PC then runs it once and gives the same answer
  const newId = (kind) => kind + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  let adding = { what: "", id: "" }; // the task being added on the Agent tab

  function newChat() {
    if (job) stop();
    thread = []; mode = null; useTab = false; selectedTab = null; keepThread(); paintHome();
  }
  function stop() { if (!job) return; job = null; client.call("ask_stop", {}, 5000).catch(() => {}); paintHome(); }

  // req: { text, useTab, mode, taskId }. again: the question is already in the chat
  async function send(req, again) {
    if (job) return;
    if (!client.isConnected()) { toast("Not connected to your PC."); return; }
    const mine = job = {};
    // Only questions that got an answer count as what was said before
    const history = [];
    thread.forEach((m, i) => { if (m.role === "assistant" && thread[i - 1]?.role === "user") history.push({ role: "user", text: thread[i - 1].text }, { role: "assistant", text: m.text }); });
    if (!again) {
      const page = req.useTab && (selectedTab || (pcStatus && pcStatus.activeTab));
      const note = req.mode ? (req.mode.type === "plan" ? "Plan a goal" : "Skill: " + req.mode.title) : page ? "With " + shortTabName(page) : "";
      thread.push({ role: "user", text: req.text, note });
      keepThread();
    }
    paintHome(true);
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
    keepThread(); paintHome(true);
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
    capSave.onclick = () => capture(); capFile.onclick = () => setTab("drop");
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
      sync.synced("capture"); toast("Saved to your PC Library");
    } catch (e) { sync.failed("capture", "Your note isn't saved yet", e, capture); } // the words stay in the box
    capturing = false; capSave.textContent = "Save to PC"; capSave.disabled = !capBox.value.trim();
  }

  // Home stays on asking, what needs an OK, and capture. The rest is one tap away and stays open once opened
  let moreOpen = false;
  function starters() {
    const wrap = el("div", "h-start");
    wrap.append(el("h2", null, "What can I help with?"));
    const eng = engineName();
    if (pcStatus && !pcStatus.engine) wrap.append(el("p", "h-sub", "Set up an AI engine in Buddy on your PC first."));
    else wrap.append(el("p", "h-sub", eng ? "Answered by " + eng + " on your PC" : "Answered by Buddy on your PC"));
    const list = (icon, rows, pick) => {
      const card = el("div", "r-card");
      rows.forEach(([name, text]) => { const b = el("button", "r-row"); b.type = "button"; b.append(svg(icon), el("span", null, name)); b.onclick = () => pick(text); card.append(b); });
      return card;
    };
    if (hub) wrap.append(hub.view("ok"));
    wrap.append(cap);
    const more = el("details", "h-more"), sum = el("summary"), inside = el("div", "h-more-in");
    more.open = moreOpen; more.addEventListener("toggle", () => { moreOpen = more.open; });
    sum.append(el("strong", null, "More"), el("span", null, "Goals, reminders, this page and ideas")); more.append(sum, inside);
    const page = pageKind(), curTab = currentTabObj();
    if (hub) inside.append(hub.view("goals"));
    if (page && curTab) {
      inside.append(el("div", "r-head-lbl h-lbl", selectedTab ? "Selected PC tab" : "Open on your PC"), el("p", "h-page", curTab.title));
      inside.append(list(page.icon, page.rows, (text) => { useTab = true; paintChips(); send({ text, useTab: true, tabId: selectedTab ? selectedTab.id : undefined }); }));
    }
    if (str) inside.append(str.view());
    const tabs = el("div", "r-tabs");
    CATS.forEach((c) => {
      const b = el("button", "r-pill"); b.type = "button"; b.setAttribute("aria-pressed", String(allCat === c.id));
      b.append(svg(c.icon), el("span", null, c.label));
      b.onclick = () => { allCat = c.id; const x = tabs.scrollLeft; paintLog(); log.querySelector(".r-tabs").scrollLeft = x; };
      tabs.append(b);
    });
    const cat = CATS.find((c) => c.id === allCat) || CATS[0];
    inside.append(tabs, list(cat.icon, cat.rows, (text) => {
      if (text === "__PLAN__") { mode = { type: "plan" }; paintChips(); box.focus(); } else fill(text);
    }));
    wrap.append(more);
    return wrap;
  }

  function paintLog(toEnd) {
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 80, was = log.scrollTop, writing = document.activeElement === capBox;
    log.replaceChildren();
    if (!client.isConnected()) {
      const off = el("div", "r-banner is-off"), m = el("div", "r-banner-meta"), b = el("button", "r-btn is-sm is-primary", "Connect"); b.type = "button"; b.onclick = () => setTab("drop");
      m.append(el("strong", null, "Not connected to your PC"), el("span", null, "On your PC, open Buddy, then Phone."));
      off.append(m, b); log.append(off);
    }
    if (!thread.length && !job) { if (client.isConnected()) log.append(starters()); log.scrollTop = was; if (writing && capBox.isConnected) capBox.focus({ preventScroll: true }); return; }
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
    chips.replaceChildren();
    if (thread.length || job) { const b = el("button", "r-pill"); b.type = "button"; b.append(svg("fresh"), el("span", null, "New chat")); b.onclick = newChat; chips.append(b); }
    // While a chat is open it covers Home, so the string is one tap away
    if ((thread.length || job) && str && str.ready()) {
      const n = str.count(), b = el("button", "r-pill"); b.type = "button";
      b.append(svg("bell"), el("span", null, n ? "Today " + n : "Today")); b.setAttribute("aria-label", n ? "Today, " + n + " to do" : "Today");
      b.onclick = str.openToday; chips.append(b);
    }
    if ((thread.length || job) && hub && hub.count()) {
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
    box.placeholder = mode ? (mode.type === "plan" ? "What do you want to get done?" : "Details for " + mode.title + "…") : useTab && page ? "Ask about " + (selectedTab ? shortTabName(curTab) : "this " + page.name) + "…" : "Ask Buddy…";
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
        if (activeTab !== "home") setTab("home"); else paintHome();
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
    actUse.onclick = () => { selectedTab = null; useTab = !!pcStatus?.activeTab; sheetBg.hidden = true; paintHome(); };
    const actOff = el("button", "r-btn is-sm", "No tab attached"); actOff.type = "button";
    actOff.onclick = () => { selectedTab = null; useTab = false; sheetBg.hidden = true; paintHome(); };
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
            if (activeTab !== "home") setTab("home"); else paintHome();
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
  // Mobile -> PC hub for Goal Agent routines, Scheduled Tasks & Third-party Apps availability checks
  // The page is built once, so a refresh never clears what is being typed; only the two lists load again
  let agentLists = null, agentRun = 0;
  async function openAgentHub() {
    const mineRun = ++agentRun;
    if (!client.isConnected()) {
      agentLists = null;
      const off = el("div", "r-banner is-off"), m = el("div", "r-banner-meta"), b = el("button", "r-btn is-sm is-primary", "Connect"); b.type = "button"; b.onclick = () => setTab("drop");
      m.append(el("strong", null, "Not connected to your PC"), el("span", null, "On your PC, open Buddy, then Phone."));
      off.append(m, b); agentPane.replaceChildren(off); return;
    }
    if (!agentLists) buildAgentHub();
    const { tWrap, aWrap } = agentLists;

    const [tRes, aRes] = await Promise.all([
      client.call("tasks_list", {}, 15000).then((d) => ({ data: d })).catch((e) => ({ error: e.message || "Could not load PC tasks." })),
      client.call("apps_list", {}, 15000).then((d) => ({ data: d })).catch((e) => ({ error: e.message || "Could not load apps." }))
    ]);
    if (mineRun !== agentRun || !agentLists) return; // a newer load, or the phone disconnected

    tWrap.replaceChildren();
    if (tRes.error) {
      tWrap.append(el("p", "r-empty", tRes.error));
    } else {
      const tList = (tRes.data && tRes.data.tasks) || [];
      if (!tList.length) tWrap.append(el("p", "r-empty", "No scheduled tasks on your PC yet."));
      tList.forEach((t) => {
        const row = el("div", "r-row"), m = el("div", "r-row-meta");
        m.append(el("strong", null, t.title), el("span", null, (t.when || "Scheduled") + (t.lastOk === false ? " · Last run failed" : t.lastOk === true ? " · Last run OK" : "")));
        const rb = el("button", "r-btn is-sm is-primary", t.running ? "Running" : "Run"); rb.type = "button"; rb.disabled = !!t.running;
        rb.onclick = async (e) => {
          e.stopPropagation(); rb.disabled = true; rb.textContent = "Running…";
          try {
            const out = await client.call("task_run", { id: t.id }, 180000);
            if (out?.awaitingApproval) toast(out.text || "Needs your OK on PC.");
            else if (out?.queued) toast("Queued for your PC.");
            else toast("Task finished on PC");
            if (activeTab === "agent") openAgentHub();
          } catch (err) { toast(err.message || "Task failed on PC."); rb.disabled = false; rb.textContent = "Run"; }
        };
        row.append(svg("spark"), m, rb); tWrap.append(row);
      });
    }

    aWrap.replaceChildren();
    if (aRes.error) {
      aWrap.append(el("p", "r-empty", aRes.error));
    } else {
      const aList = (aRes.data && aRes.data.apps) || [];
      if (!aList.length) aWrap.append(el("p", "r-empty", "No apps available from PC."));
      aList.forEach((app) => {
        const row = el("div", "r-row"), m = el("div", "r-row-meta");
        m.append(el("strong", null, app.name), el("span", null, app.does));
        const ob = el("button", "r-btn is-sm", "Open"); ob.type = "button";
        ob.onclick = async () => {
          if (ob.disabled) return;
          ob.disabled = true; ob.textContent = "Opening…";
          try {
            const opened = await client.call("open_tab", { url: app.url, activate: true }, 15000);
            selectedTab = { id: opened.id, title: app.name, url: opened.url, kind: "page" };
            useTab = true;
            toast("Opened " + app.name + " on PC — tap Send to check");
            if (activeTab !== "home") setTab("home"); else paintHome();
            fill("Check availability, prices, timings, and sold-out status on this " + app.name + " page. Do not guess missing details.");
          } catch (err) { toast(err.message || "Could not open app on PC."); }
          finally { ob.disabled = false; ob.textContent = "Open"; }
        };
        row.append(svg("globe"), m, ob); aWrap.append(row);
      });
    }
  }

  function buildAgentHub() {
    const ROUTINE_PROMPTS = {
      morning: { q: "What are your top 1–2 priorities today?", chips: ["Finish active work", "Clear inbox & replies", "Plan the week"] },
      triage: { q: "What do you want to decide or reply?", chips: ["Confirm / Agree", "Ask for details", "Reschedule", "Polite decline"] },
      wrap: { q: "What did you work on or finish today?", chips: ["Summarise open tab", "List tomorrow top 3", "Draft status update"] },
      research: { q: "What exact topic or decision should I research & plan?", chips: ["Product / feature plan", "Compare 2+ options", "Learn a topic fast", "Project roadmap"] }
    };

    const runSwarm = async (routineId, label, note, clarified) => {
      if (job) { toast("Wait for the current reply or tap Stop first."); return; }
      sheetBg.hidden = true;
      if (activeTab !== "home") setTab("home");
      const userText = note ? label + ": " + note : "Run team routine: " + label;
      thread.push({ role: "user", text: userText, note: "Team Swarm on PC" });
      keepThread(); paintHome(true);
      const mine = job = {};
      paintHome(true);
      const taskId = newId("sw");
      try {
        const res = await client.call("swarm_run", {
          taskId,
          routineId,
          note: note || "",
          clarified: !!clarified,
          hasTab: !!(useTab && pageKind()),
          useTab: useTab && !!pageKind(),
          tabId: selectedTab ? selectedTab.id : undefined
        }, 180000);
        if (job !== mine) return;
        if (res && res.needsClarification) {
          thread.push({ role: "assistant", text: res.reason || "Tell me a bit more about what you need first so I don’t guess or waste tokens." });
        } else {
          thread.push({ role: "assistant", text: res.text || "Done.", note: res.followUpAction ? "To approve on your PC: " + res.followUpAction : "" });
        }
      } catch (e) {
        if (job !== mine) return;
        thread.push({ role: "error", text: (e && e.message) || "Routine failed on PC." });
      } finally {
        if (job === mine) job = null;
        keepThread(); paintHome(true);
      }
    };

    const askRoutineContext = (routineId, label) => {
      const spec = ROUTINE_PROMPTS[routineId] || ROUTINE_PROMPTS.research;
      const cWrap = el("div", "r-card"), cPad = el("div", "r-pad");
      const cHead = el("div", "r-sheet-head"), back = el("button", "r-btn is-sm", "Close"); back.type = "button"; back.onclick = () => { sheetBg.hidden = true; };
      cHead.append(el("h3", null, label), back);
      const inp = el("input", "r-input"); inp.placeholder = "Type topic, goal, or details…";
      const chipRow = el("div", "r-tabs");
      spec.chips.forEach((opt) => {
        const ch = el("button", "r-pill", opt); ch.type = "button";
        ch.onclick = () => { inp.value = opt; };
        chipRow.append(ch);
      });
      const goBtn = el("button", "r-btn is-primary", "Run on PC"); goBtn.type = "button";
      goBtn.style.cssText = "width:100%;margin-top:8px;";
      goBtn.onclick = () => {
        const val = inp.value.trim();
        if (!val && !(useTab && pageKind())) { toast("Add a topic first so Buddy doesn't guess."); inp.focus(); return; }
        runSwarm(routineId, label, val, true);
      };
      cPad.append(el("p", "r-hint", spec.q), chipRow, inp, goBtn);
      cWrap.append(cPad);
      sheet.replaceChildren(cHead, cWrap);
      sheetBg.hidden = false;
      inp.focus();
    };

    const rCard = el("div", "r-card");
    [["morning", "Morning Kickoff", "Focus brief & top 3 priorities"], ["triage", "Triage & Reply", "Key points & draft reply"], ["wrap", "End-of-Day Wrap", "Recap & tomorrow plan"], ["research", "Research & Plan", "Takeaways & checklist"]].forEach(([id, lbl, sub]) => {
      const b = el("button", "r-row"), m = el("div", "r-row-meta"); b.type = "button";
      m.append(el("strong", null, lbl), el("span", null, sub));
      b.append(svg("layers"), m); b.onclick = () => askRoutineContext(id, lbl); rCard.append(b);
    });

    const addBox = el("div", "r-card"), addPad = el("div", "r-pad"), addRow = el("div", "r-search-row");
    const tInp = el("input", "r-input"); tInp.placeholder = "Remind me to call mum at 5 pm";
    const tBtn = el("button", "r-btn is-primary is-sm", "Add"); tBtn.type = "button";
    tBtn.onclick = async () => {
      const val = tInp.value.trim();
      if (!val) return;
      tBtn.disabled = true; tBtn.textContent = "Adding…";
      if (adding.what !== val) adding = { what: val, id: newId("add") };
      try {
        // parse: the PC reads the day and time from the words
        const made = await client.call("task_create", { what: val, taskId: adding.id, parse: true, kind: "custom", repeat: "daily", time: "09:00", web: /\b(news|price|weather|latest|flight|ticket|train)\b/i.test(val) }, 15000);
        adding = { what: "", id: "" };
        toast((made && made.when ? "Set: " + made.when : "Scheduled on your PC") + (made && made.note ? ". " + made.note : "")); tInp.value = "";
        if (activeTab === "agent") openAgentHub();
      } catch (e) { toast(e.message || "Could not create task."); }
      finally { tBtn.disabled = false; tBtn.textContent = "Add"; }
    };
    addRow.append(tInp, tBtn); addPad.append(addRow); addBox.append(addPad);

    const tWrap = el("div", "r-card"); tWrap.append(el("p", "r-empty", "Loading PC tasks…"));
    const aWrap = el("div", "r-card"); aWrap.append(el("p", "r-empty", "Loading apps…"));

    // Render immediately so Team routines stay instant while RPCs load
    agentPane.replaceChildren(
      el("div", "r-head-lbl h-lbl", "Team routines (runs on PC)"), rCard,
      el("div", "r-head-lbl h-lbl", "PC scheduled tasks"), addBox, tWrap,
      el("div", "r-head-lbl h-lbl", "Apps & availability (opens on PC)"), aWrap
    );
    agentLists = { tWrap, aWrap };
  }

  function useSkill(it) { mode = { type: "skill", id: it.id, title: it.title }; sheetBg.hidden = true; if (activeTab !== "home") setTab("home"); else paintChips(); box.focus(); }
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

  function paintHome(toEnd) { paintLog(toEnd); paintChips(); paintGo(); grow(); }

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
            setTab("home");
            box.focus();
          } catch (e) { toast(e.message); }
        };
        const op = el("button", "r-btn is-sm", "Open on PC"); op.type = "button";
        op.onclick = async () => { try { await client.call("open_tab", { url: full.url }); toast("Opened on PC"); } catch (e) { toast(e.message); } };
        acts.append(opAsk, op);
      }
      if (full.group === "prompts" || full.group === "skills") {
        const use = el("button", "r-btn is-sm is-primary", "Use in Home"); use.type = "button";
        use.onclick = () => { if (full.group === "skills") { useSkill(full); return; } sheetBg.hidden = true; setTab("home"); fill(full.text || full.title); };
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
    libPane.prepend(el("h2", "r-title", "Library")); // the bottom bar has no Library button to show where you are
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

  let linked = false, paired = false;
  try { paired = !!localStorage.getItem("drop-host"); } catch { /* not kept */ }
  setTimeout(() => { if (paired && !linked && !client.isConnected()) sync.drop(); }, 10000); // opened, and the PC never answered
  client.onConn((ready) => {
    if (ready) linked = true; else if (linked) sync.drop();
    sync.conn(ready);
    if (activeTab === "home") { paintHome(); if (ready) refreshStatus(); }
    if (activeTab === "agent") openAgentHub();
    if (activeTab === "library") { renderLibrary(); if (ready) refreshLibrary(); }
  });
  addEventListener("sharpt-manual-refresh", () => {
    if (client.isConnected()) {
      refreshStatus();
      if (activeTab === "agent") openAgentHub();
      if (activeTab === "library") refreshLibrary();
    } else if (activeTab === "home") {
      paintHome();
    }
  });

  // A paired phone opens where it was left, and a new one on Drop, where pairing starts
  let first = "drop";
  try { if (localStorage.getItem("drop-host")) first = localStorage.getItem("sharpt-tab") || "home"; } catch { /* Drop */ }
  setTab(first === "library" || navBtns.some((b) => b.dataset.rtab === first) ? first : "drop");
})();
