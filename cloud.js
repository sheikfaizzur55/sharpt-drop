// Sharpt Drop Mobile Cloud Relay (Option C: Supabase Hybrid Relay).
// - Uses fast direct PeerJS whenever PC is connected.
// - Automatically falls back to Supabase when PC sleeps/closes:
//   Library reads/saves work immediately; Ask/Plan/Open actions queue for PC wakeup.
// - Auto-discovers PC peer_id (zero QR scanning needed after sign-in!).
(() => {
  "use strict";
  // Switched off: supabase.co is blocked in India, so nothing here is shown and nothing is sent. A saved sign-in stays on the phone.
  // To bring it back, add  window.SHARPT_CLOUD = true;  to config.js (and to cloud-logic.js in the extension)
  if (window.SHARPT_CLOUD !== true) {
    // An old emailed sign-in link must not stay in the address or be taken for a pairing code
    if (/^#(access_token|error|error_description)=|&(access_token|error_description)=/.test(location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
      location.reload();
    }
    return;
  }
  const KEY = "sharpt-cloud-cfg";
  const DEFAULT_SUPABASE_URL = "https://qksuxvbqbwokevcryrpx.supabase.co";
  const DEFAULT_SUPABASE_KEY = "sb_publishable_1dfmhuUXTvlkjIU60_pW6w_e64ZaxGv";
  const ALLOWED_OPS = new Set(["status", "ask", "ask_stop", "library_list", "library_get", "library_save", "library_delete", "open_tab", "agent_plan", "tabs_list", "switch_tab", "tasks_list", "task_run", "task_create", "swarm_run", "apps_list", "home_get", "home_do", "engines_list", "engine_set"]);

  let cfg = load();
  let refreshPromise = null;
  function load() {
    try { return Object.assign({ enabled: false, url: "", anonKey: "", email: "", accessToken: "", refreshToken: "", expiresAt: 0, userId: "" }, JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch { return { enabled: false, url: "", anonKey: "", email: "", accessToken: "", refreshToken: "", expiresAt: 0, userId: "" }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} }
  const isSignedIn = () => !!(cfg.enabled && cfg.url && cfg.anonKey && cfg.accessToken && cfg.userId);
  const normUrl = (u) => {
    const s = String(u || "").trim().replace(/\/+$/, "");
    try { const p = new URL(s); return p.protocol === "https:" ? p.origin : ""; } catch { return ""; }
  };
  const headers = (tok) => {
    const h = { "Content-Type": "application/json", apikey: cfg.anonKey };
    if (tok) h.Authorization = "Bearer " + tok;
    return h;
  };
  async function req(path, opts) {
    let res;
    try {
      res = await fetch(cfg.url + path, opts);
    } catch {
      throw new Error("Can't reach the cloud server on this network. Direct QR pairing still works — or use DNS 1.1.1.1 / a custom URL in Advanced.");
    }
    const txt = await res.text();
    let data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch { data = txt; }
    if (!res.ok) throw new Error((data && (data.msg || data.message || data.error_description || data.error)) || ("HTTP " + res.status));
    return data;
  }
  async function ensureToken() {
    if (cfg.accessToken && cfg.expiresAt > Date.now() + 60000) return cfg.accessToken;
    if (!cfg.refreshToken) throw new Error("Sign in to Cloud Relay again.");
    if (!refreshPromise) {
      refreshPromise = (async () => {
        const d = await req("/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: headers(""), body: JSON.stringify({ refresh_token: cfg.refreshToken }) });
        cfg.accessToken = d.access_token || "";
        cfg.refreshToken = d.refresh_token || cfg.refreshToken;
        cfg.expiresAt = Date.now() + ((Number(d.expires_in) || 3600) * 1000);
        if (d.user?.id) cfg.userId = d.user.id;
        save();
        return cfg.accessToken;
      })().finally(() => { refreshPromise = null; });
    }
    return refreshPromise;
  }
  async function applySession(data, email) {
    const s = data?.session || data;
    if (!s?.access_token) throw new Error("Check your email to confirm sign-in, then try again.");
    cfg.enabled = true;
    cfg.accessToken = s.access_token;
    cfg.refreshToken = s.refresh_token || "";
    cfg.expiresAt = Date.now() + ((Number(s.expires_in) || 3600) * 1000);
    cfg.userId = s.user?.id || cfg.userId;
    cfg.email = s.user?.email || email || cfg.email;
    save();
    await discoverPc();
  }
  // The page starts again after a sign-in, so it connects to the PC that was found. The message is shown once it is back
  const NOTE = "sharpt-cloud-note";
  function restart(msg) { try { sessionStorage.setItem(NOTE, msg); } catch {} location.reload(); }

  // The emailed sign-in link comes back here with the session (or an error) after the #
  const back = new URLSearchParams(location.hash.slice(1));
  const fromLink = back.has("access_token") || back.has("error") || back.has("error_description");
  async function finishLink() {
    history.replaceState(null, "", location.pathname + location.search); // the session must not stay in the address or the history
    if (!back.has("access_token")) {
      const expired = /expired|invalid/i.test((back.get("error_code") || "") + " " + (back.get("error_description") || ""));
      restart(expired ? "That sign-in link has expired or was already used. Send a new one." : "Sign-in didn't work: " + (back.get("error_description") || "try again."));
      return;
    }
    try {
      if (!cfg.url) { cfg.url = DEFAULT_SUPABASE_URL; cfg.anonKey = DEFAULT_SUPABASE_KEY; } // the link can open in another browser than the one that asked for it
      const tok = back.get("access_token");
      const user = await req("/auth/v1/user", { method: "GET", headers: headers(tok) });
      if (!user?.id) throw new Error("the link could not be checked.");
      // A link this phone didn't ask for could belong to someone else, who would then see what is sent through it
      const asked = cfg.linkFor && cfg.linkFor.email === String(user.email || "").toLowerCase() && Date.now() - cfg.linkFor.at < 3600000;
      if (!asked && !confirm("Sign in to Cloud Relay as " + (user.email || "this account") + "?\n\nOnly continue if this is your account and you asked for the link.")) { restart("Sign-in cancelled."); return; }
      delete cfg.linkFor;
      await applySession({ access_token: tok, refresh_token: back.get("refresh_token"), expires_in: back.get("expires_in"), user }, user.email)
        .catch((e) => { if (!isSignedIn()) throw e; }); // signed in, only the PC wasn't found yet
      restart("Signed in as " + (user.email || "your account") + ".");
    } catch (e) { restart("Sign-in didn't work: " + ((e && e.message) || "try again.")); }
  }

  async function discoverPc() {
    if (!isSignedIn()) return "";
    const tok = await ensureToken();
    const rows = await req("/rest/v1/sharpt_devices?select=peer_id,device_name,last_seen&user_id=eq." + encodeURIComponent(cfg.userId) + "&kind=eq.pc&order=last_seen.desc&limit=1", { method: "GET", headers: headers(tok) });
    const pid = rows?.[0]?.peer_id || "";
    if (/^drop-[0-9a-f]{32}$/.test(pid)) {
      localStorage.setItem("drop-host", pid);
      return pid;
    }
    return "";
  }
  async function redeemCode(code) {
    if (!isSignedIn()) throw new Error("Sign in first, then enter the 6-digit code.");
    const c = String(code || "").replace(/\D/g, "").slice(0, 6);
    if (c.length !== 6) throw new Error("Enter the 6-digit code from Buddy on your PC.");
    const tok = await ensureToken();
    const pid = await req("/rest/v1/rpc/redeem_pair_code", { method: "POST", headers: headers(tok), body: JSON.stringify({ p_code: c }) });
    if (!/^drop-[0-9a-f]{32}$/.test(String(pid || ""))) throw new Error("Invalid or expired pairing code.");
    localStorage.setItem("drop-host", pid);
    return pid;
  }

  // ---------- Cloud fallback handlers (when PC PeerJS is asleep/offline) ----------
  async function cloudLibraryList(payload) {
    const tok = await ensureToken();
    const q = String(payload?.query || "").trim().toLowerCase();
    const grp = String(payload?.group || "all").toLowerCase();
    const rows = await req("/rest/v1/sharpt_library_mirror?select=item_id,group_name,kind,title,url,preview,pinned,updated_at&user_id=eq." + encodeURIComponent(cfg.userId) + "&deleted=eq.false&order=pinned.desc,updated_at.desc&limit=200", { method: "GET", headers: headers(tok) });
    const all = (rows || []).map((r) => ({ id: r.item_id, group: r.group_name, kind: r.kind, title: r.title, url: r.url, preview: r.preview, pinned: !!r.pinned, deletable: String(r.item_id).startsWith("sp:") || String(r.item_id).startsWith("mob:") }));
    const counts = { all: all.length, saved: 0, skills: 0, prompts: 0, projects: 0, chats: 0 };
    all.forEach((x) => { if (counts[x.group] !== undefined) counts[x.group]++; });
    let items = grp === "all" ? all : all.filter((x) => x.group === grp);
    if (q) items = items.filter((x) => (x.title + " " + x.preview + " " + x.kind + " " + x.url).toLowerCase().includes(q));
    return { counts, items, fromCloud: true };
  }
  async function cloudLibraryGet(payload) {
    const tok = await ensureToken();
    const rows = await req("/rest/v1/sharpt_library_mirror?select=*&user_id=eq." + encodeURIComponent(cfg.userId) + "&item_id=eq." + encodeURIComponent(String(payload?.id || "")) + "&limit=1", { method: "GET", headers: headers(tok) });
    const r = rows?.[0];
    if (!r) throw new Error("Item not found in Cloud Library.");
    return { id: r.item_id, group: r.group_name, kind: r.kind, title: r.title, url: r.url, preview: r.preview, text: r.body || "", deletable: String(r.item_id).startsWith("sp:") || String(r.item_id).startsWith("mob:") };
  }
  async function cloudLibrarySave(payload) {
    const tok = await ensureToken();
    const text = String(payload?.text || "").trim();
    const isUrl = /^https?:\/\//i.test(text);
    const id = "mob:" + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36));
    const title = String(payload?.title || (isUrl ? text : text.split("\n")[0]) || "Saved from phone").slice(0, 140);
    await req("/rest/v1/sharpt_library_mirror", {
      method: "POST",
      headers: Object.assign(headers(tok), { Prefer: "return=minimal" }),
      body: JSON.stringify([{
        user_id: cfg.userId, item_id: id, group_name: "saved", kind: isUrl ? "Link" : "Note",
        title, url: isUrl ? text : "", preview: text.slice(0, 160), body: isUrl ? "" : text, pinned: false, deleted: false,
        updated_at: new Date().toISOString()
      }])
    });
    return { saved: true, id, title, fromCloud: true };
  }
  async function cloudLibraryDelete(payload) {
    const id = String(payload?.id || "");
    if (!id.startsWith("mob:") && !id.startsWith("sp:")) throw new Error("Only Saved items can be deleted.");
    const tok = await ensureToken();
    await req("/rest/v1/sharpt_library_mirror?user_id=eq." + encodeURIComponent(cfg.userId) + "&item_id=eq." + encodeURIComponent(id), {
      method: "PATCH",
      headers: Object.assign(headers(tok), { Prefer: "return=minimal" }),
      body: JSON.stringify({ deleted: true, updated_at: new Date().toISOString() })
    });
    return { deleted: true, fromCloud: true };
  }
  async function cloudQueue(op, payload) {
    if (!ALLOWED_OPS.has(op)) throw new Error("Unsupported action.");
    const tok = await ensureToken();
    const rows = await req("/rest/v1/sharpt_relay_queue", {
      method: "POST",
      headers: Object.assign(headers(tok), { Prefer: "return=representation" }),
      body: JSON.stringify([{ user_id: cfg.userId, from_device: "phone", to_device: "pc", op, payload: payload || {}, status: "queued" }])
    });
    const job = rows?.[0];
    if (!job?.id) throw new Error("Could not queue request.");
    // Wait briefly in case PC is awake behind a strict firewall; survive single transient poll errors
    for (let i = 0; i < 9; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      let cur = null;
      try {
        const check = await req("/rest/v1/sharpt_relay_queue?select=status,result,error&id=eq." + encodeURIComponent(job.id), { method: "GET", headers: headers(tok) });
        cur = check?.[0];
      } catch { continue; }
      if (cur?.status === "done") return cur.result || {};
      if (cur?.status === "awaiting_approval") return { text: cur.result?.message || "This action needs your approval before running.", awaitingApproval: true, jobId: job.id };
      if (cur?.status === "failed") throw new Error(cur.error || "PC action failed.");
    }
    if (op === "ask") return { text: "Queued for your PC via Cloud Relay. Buddy will process this automatically as soon as your PC wakes up.", queued: true };
    if (op === "task_run" || op === "swarm_run") return { text: "Queued for your PC via Cloud Relay.", queued: true, jobId: job.id };
    throw new Error("Queued for your PC — it will run automatically when Buddy opens on your PC.");
  }

  // Wrap SharptDropClient so Home & Library get hybrid PeerJS -> Cloud Relay fallback transparently!
  const raw = window.SharptDropClient;
  if (raw) {
    const origCall = raw.call.bind(raw);
    const origIsConn = raw.isConnected.bind(raw);
    raw.call = async (op, payload, timeoutMs) => {
      if (origIsConn()) {
        try { return await origCall(op, payload, timeoutMs); }
        catch (err) {
          if (!isSignedIn() || !/disconnect|closed|not connected|timeout/i.test(String(err?.message || ""))) throw err;
        }
      }
      if (!isSignedIn()) throw new Error("Not connected. Open Buddy on your PC, or enable Cloud Relay in ⋮ Menu.");
      if (op === "status") return { engine: "cloud-relay", ready: true, activeTab: null, cloudOnly: true, counts: {} };
      if (op === "library_list") return cloudLibraryList(payload);
      if (op === "library_get") return cloudLibraryGet(payload);
      if (op === "library_save") return cloudLibrarySave(payload);
      if (op === "library_delete") return cloudLibraryDelete(payload);
      return cloudQueue(op, payload);
    };
    raw.isCloudReady = isSignedIn;
    raw.hasPeer = origIsConn;
    raw.isConnected = () => origIsConn() || isSignedIn();
  }

  // ---------- Sleek Cloud Relay Modal ----------
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  let modal = null, note = "", busy = false;
  function render() {
    if (!modal) return;
    const b = modal.querySelector(".r-sheet");
    b.replaceChildren();
    const hd = el("div", "r-sheet-head"), close = el("button", "r-btn is-sm", "Close"); close.type = "button"; close.onclick = () => { modal.hidden = true; };
    hd.append(el("h3", null, "Cloud Relay (Always-On)"), close);
    b.append(hd, el("p", "r-hint", "Sign in once to stay connected to your PC — no QR code needed."));
    if (note) b.append(el("div", "r-banner", note));
    if (!isSignedIn()) {
      const u = el("input", "r-input"); u.placeholder = "https://xxxx.supabase.co"; u.value = cfg.url || DEFAULT_SUPABASE_URL;
      const k = el("input", "r-input"); k.type = "password"; k.placeholder = "Publishable / Anon Key"; k.value = cfg.anonKey || DEFAULT_SUPABASE_KEY;
      const em = el("input", "r-input"); em.type = "email"; em.placeholder = "Email address"; em.value = cfg.email;
      const pw = el("input", "r-input"); pw.type = "password"; pw.placeholder = "Password";
      const acts = el("div", "r-actions");
      const go = async (fn, ok) => {
        if (busy) return;
        const nu = normUrl(u.value || DEFAULT_SUPABASE_URL);
        const nk = (k.value || DEFAULT_SUPABASE_KEY).trim();
        if (!nu || nk.length < 20) { note = "Enter a valid server URL and public key in Advanced."; render(); return; }
        const prevUrl = cfg.url, prevKey = cfg.anonKey;
        cfg.url = nu; cfg.anonKey = nk;
        busy = true; note = "Connecting…"; render();
        try { await fn(); save(); note = ok; }
        catch (e) { cfg.url = prevUrl; cfg.anonKey = prevKey; note = e.message; }
        finally { busy = false; render(); }
      };
      const si = el("button", "r-btn is-primary is-sm", busy ? "Connecting…" : "Sign in"); si.type = "button"; si.disabled = busy;
      si.onclick = () => go(async () => { const d = await req("/auth/v1/token?grant_type=password", { method: "POST", headers: headers(""), body: JSON.stringify({ email: em.value.trim(), password: pw.value }) }); await applySession(d, em.value).catch((e) => { if (!isSignedIn()) throw e; }); restart("Signed in as " + cfg.email + "."); }, "Signed in. Connecting to your PC…");
      const ml = el("button", "r-btn is-sm", "Email link"); ml.type = "button"; ml.disabled = busy;
      ml.onclick = () => go(async () => { if (!/^\S+@\S+\.\S+$/.test(em.value.trim())) throw new Error("Type your email address first."); cfg.email = em.value.trim(); cfg.linkFor = { email: cfg.email.toLowerCase(), at: Date.now() }; save(); await req("/auth/v1/otp?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { method: "POST", headers: headers(""), body: JSON.stringify({ email: em.value.trim(), create_user: true }) }); }, "Check your email, then open the link on this phone.");
      acts.append(si, ml);
      const adv = el("details"); adv.style.cssText = "margin-top:6px;font-size:12px;";
      const sum = el("summary", "r-hint", "Advanced: use your own server"); sum.style.cursor = "pointer";
      const advWrap = el("div"); advWrap.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-top:8px;";
      advWrap.append(u, k);
      adv.append(sum, advWrap);
      b.append(em, pw, acts, adv);
      return;
    }
    b.append(el("span", "r-badge", "Connected: " + (cfg.email || "Account")));
    const codeRow = el("div", "r-search-row");
    const ci = el("input", "r-input"); ci.placeholder = "6-digit backup code from PC"; ci.inputMode = "numeric"; ci.maxLength = 6;
    const cb = el("button", "r-btn is-sm is-primary", "Pair"); cb.type = "button";
    cb.onclick = async () => { try { await redeemCode(ci.value); note = "Paired! Reloading…"; render(); setTimeout(() => location.reload(), 600); } catch (e) { note = e.message; render(); } };
    codeRow.append(ci, cb);
    const acts = el("div", "r-actions");
    const syncBtn = el("button", "r-btn is-sm", "Find PC"); syncBtn.type = "button";
    syncBtn.onclick = async () => {
      try { const id = await discoverPc(); note = id ? "Found PC! Reload to connect directly." : "No PC heartbeat yet."; }
      catch (e) { note = e.message || "Could not look up PC."; }
      render();
    };
    const outBtn = el("button", "r-btn is-sm is-danger", "Sign out"); outBtn.type = "button";
    outBtn.onclick = async () => {
      try { if (cfg.accessToken) await req("/auth/v1/logout", { method: "POST", headers: headers(cfg.accessToken) }); } catch {}
      cfg.enabled = false; cfg.accessToken = ""; cfg.refreshToken = ""; cfg.expiresAt = 0; cfg.userId = ""; save(); note = "Signed out."; render();
    };
    acts.append(syncBtn, outBtn);
    b.append(codeRow, acts);
  }
  function openModal() {
    if (!modal) {
      modal = el("div", "r-sheet-bg"); modal.hidden = true;
      modal.append(el("div", "r-sheet"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
      document.body.append(modal);
    }
    note = "";
    modal.hidden = false;
    render();
  }

  // Inject "Cloud Relay" into the ⋮ menu
  const menu = document.getElementById("menu");
  if (menu) {
    const btn = el("button", null, "Cloud Relay"); btn.type = "button"; btn.id = "cloudMenuBtn";
    btn.addEventListener("click", () => openModal());
    menu.prepend(btn);
  }

  if (fromLink) finishLink();
  else {
    let said = ""; try { said = sessionStorage.getItem(NOTE) || ""; sessionStorage.removeItem(NOTE); } catch {}
    if (said) { openModal(); note = said; render(); }
  }
  if (!fromLink && isSignedIn()) discoverPc().catch(() => {});
  window.SharptCloudMobile = { open: openModal, isSignedIn, discoverPc, redeemCode };
})();
