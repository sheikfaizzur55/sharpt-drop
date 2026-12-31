(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX = 100 * 1024 * 1024; // files are held in memory
  const { phonePage, server } = window.DROP_CONFIG;
  const H = window.DropHistory;
  const D = window.DropDevice;

  // Inside the extension this page is the receiver; on the web it is the phone.
  const isPC = location.protocol === "chrome-extension:";
  const hostId = isPC ? loadId() : phoneHost();
  let peer, conn;
  const waiting = []; // sent and not yet acknowledged, oldest first
  const seen = new Set(); // ids of messages already received, so a repeat is not listed twice
  const RETRY_AGE = 24 * 60 * 60 * 1000; // older undelivered items wait for a tap on Resend
  let chain = Promise.resolve(); // sends one after another, in the order asked for
  let again = 0; // the phone's next reconnect attempt
  const views = new Map(); // item -> its time label and object URL

  const say = (msg) => { $("status").textContent = msg; };

  function loadId() {
    let id = localStorage.getItem("drop-id");
    if (!id) {
      id = "drop-" + crypto.randomUUID().replace(/-/g, "");
      localStorage.setItem("drop-id", id);
    }
    return id;
  }

  function phoneHost() {
    const scanned = location.hash.slice(1);
    if (/^drop-[0-9a-f]{32}$/.test(scanned)) localStorage.setItem("drop-host", scanned);
    return scanned || localStorage.getItem("drop-host") || "";
  }

  // Tells the app around the chat that something arrived or was delivered, so it can say so on any screen
  function announce(type, item) {
    const note = { sharptDrop: type, kind: item.kind, name: String(item.kind === "file" ? item.name : item.text).replace(/\s+/g, " ").slice(0, 60) };
    if (window.parent !== window) window.parent.postMessage(note, location.origin);
    else window.dispatchEvent(new CustomEvent("sharpt-drop", { detail: note }));
  }

  // The connected phone's model, under the status on the computer. An older phone page doesn't send one
  function showDevice(name) {
    if (!isPC) return;
    $("device").textContent = name;
    $("device").hidden = !name;
  }

  const again_cbs = []; // listeners notified when PeerJS connection changes
  const rpcWait = new Map(); // id -> { resolve, reject, timer }
  let connState = false;
  function notifyConn(ready) {
    connState = !!ready;
    // an answer can't arrive on a closed connection: say so now, not when the wait runs out
    if (!connState) for (const [id, w] of rpcWait) { rpcWait.delete(id); clearTimeout(w.timer); w.reject(new Error("The connection to your PC dropped. Try again once it's back.")); }
    again_cbs.forEach((f) => { try { f(connState); } catch {} });
  }
  function rpcCall(op, payload, timeoutMs) {
    if (!conn || isPC) return Promise.reject(new Error("Connect to your PC first."));
    const id = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        rpcWait.delete(id);
        reject(new Error("Your PC took too long to answer. Make sure Buddy is open on your PC."));
      }, timeoutMs || 45000);
      rpcWait.set(id, { resolve, reject, timer });
      try { conn.send({ kind: "rpc_req", id, op, payload: payload || {} }); }
      catch (err) { clearTimeout(timer); rpcWait.delete(id); reject(err); }
    });
  }
  window.SharptDropClient = {
    call: rpcCall,
    isConnected: () => connState,
    onConn: (fn) => { again_cbs.push(fn); fn(connState); },
    retry: () => { if (conn) return; if (!peer || peer.destroyed) location.reload(); else reconnect(0); },
    sendText: (t) => { if (typeof t === "string" && t.trim()) deliver(t); }
  };

  function setReady(ready) {
    notifyConn(ready);
    $("sharedSend").disabled = !ready;
    if (!isPC) $("offline").hidden = ready;
    $("sendText").disabled = !ready;
    for (const input of document.querySelectorAll("input[type=file]")) {
      input.disabled = !ready;
      input.parentElement.classList.toggle("off", !ready);
    }
    document.body.classList.toggle("ready", ready);
    if (isPC) $("pair").hidden = ready;
  }

  function start() {
    peer = isPC ? new Peer(hostId, server) : new Peer(server);

    // A blocked or unreachable server raises no error of its own, so say something after a while
    setTimeout(() => {
      if (peer.open || conn || peer.destroyed || !/^(Starting|Connecting)/.test($("status").textContent)) return;
      say(isPC ? "Can't reach the pairing server. Reload Buddy on chrome://extensions, then open this again. If it stays, this network may block 0.peerjs.com."
        : "Can't reach the pairing server. Check your connection and reload this page.");
    }, 10000);

    peer.on("open", () => {
      if (isPC) { say("Waiting for your phone…"); showPairing(); }
      else connect();
    });
    if (isPC) peer.on("connection", attach);

    peer.on("disconnected", () => { if (!peer.destroyed) setTimeout(() => peer.disconnected && !peer.destroyed && peer.reconnect(), 2000); });
    peer.on("error", (err) => {
      if (!conn) reconnect(5000);
      if (err.type === "peer-unavailable") say("Computer not found. Open it there, then tap Retry.");
      else if (["server-error", "network", "socket-error", "socket-closed"].includes(err.type)) say(isPC ? "Can't reach the pairing server. Check the internet connection." : "Can't reach the pairing server. Check your internet, then tap Retry.");
      else if (err.type === "unavailable-id") say("Drop is already open in another window. Close it there and reopen this.");
      else say("Connection problem: " + err.type);
    });
  }

  function connect() {
    say("Connecting to your PC…");
    attach(peer.connect(hostId, { reliable: true }));
  }

  // The phone tries again by itself; the computer only has to wait
  function reconnect(wait) {
    if (isPC) return;
    clearTimeout(again);
    again = setTimeout(() => {
      if (conn || !peer || peer.destroyed || document.hidden) return;
      if (peer.disconnected) peer.reconnect();
      else if (peer.open) connect();
      reconnect(8000);
    }, wait);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !conn) reconnect(300); });

  // Sends now if connected. If not, the item waits and goes with the next connection
  function transmit(item) {
    if (!conn) { update(item, "waiting"); return; }
    if (item.state === "sending" && item.via === conn) return;
    const c = conn;
    item.via = c;
    item.mid = item.mid || crypto.randomUUID();
    update(item, "sending");
    say(item.kind === "file" ? "Sending " + item.name + "…" : "Sending…");
    chain = chain.then(async () => {
      const msg = item.kind === "text" ? { kind: "text", mid: item.mid, text: item.text }
        : { kind: "file", mid: item.mid, name: item.name, type: item.type, data: await item.blob.arrayBuffer() };
      if (c !== conn || item.gone) return;
      c.send(msg);
      waiting.push(item);
    }).catch(() => update(item, "failed"));
  }

  // Everything that did not arrive, oldest first
  function flush() {
    waiting.length = 0;
    for (const item of views.keys()) {
      if (item.dir === "out" && (item.state === "waiting" || (item.state !== "sent" && Date.now() - item.time < RETRY_AGE))) transmit(item);
    }
  }

  function attach(c) {
    c.on("open", () => {
      const old = conn;
      conn = c;
      if (old && old !== c) old.close();
      clearTimeout(again);
      setReady(true);
      showDevice("");
      if (!isPC) D.name(navigator).then((device) => { if (device && c === conn) c.send({ kind: "hello", device }); }).catch(() => {});
      if (isPC) localStorage.setItem("drop-paired", "1"); // next time, listen as soon as Sharpt opens
      say(isPC ? "Phone connected" : "Connected to your PC");
      flush();
    });
    c.on("data", (msg) => {
      if (c !== conn) return;
      if (msg?.kind === "hello") { showDevice(D.clean(msg.device)); }
      else if (msg?.kind === "rpc_res" && msg.id && rpcWait.has(msg.id)) {
        const w = rpcWait.get(msg.id); rpcWait.delete(msg.id); clearTimeout(w.timer);
        if (msg.ok) w.resolve(msg.data); else w.reject(new Error(msg.error || "Action failed on PC."));
      } else receive(msg);
    });
    c.on("close", () => {
      if (conn !== c) return;
      conn = null;
      setReady(false);
      showDevice("");
      waiting.length = 0;
      for (const item of views.keys()) if (item.state === "sending") update(item, "failed");
      say(isPC ? "Phone disconnected. Waiting…" : "Disconnected. Reconnecting…");
      reconnect(2000);
    });
    c.on("error", (err) => say("Transfer problem: " + err.type));
  }

  function receive(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.kind === "ack") {
      // an older version of the other side acknowledges without an id: then it is the oldest one
      const at = msg.mid ? waiting.findIndex((i) => i.mid === msg.mid) : 0;
      const item = at < 0 ? null : waiting.splice(at, 1)[0];
      if (item) { update(item, "sent"); announce("sent", item); }
      say(waiting.length ? "Sending…" : "Delivered");
      return;
    }
    const mid = typeof msg.mid === "string" ? msg.mid : "";
    if (mid && seen.has(mid)) { conn.send({ kind: "ack", mid }); return; } // sent again because our answer got lost
    let item;
    if (msg.kind === "text" && typeof msg.text === "string") item = keep({ dir: "in", kind: "text", mid, text: msg.text });
    else if (msg.kind === "file" && msg.data) {
      const type = String(msg.type || "");
      item = keep({ dir: "in", kind: "file", mid, name: String(msg.name || "file"), type, blob: new Blob([msg.data], { type: kindOf(type) }) });
    } else return;
    conn.send({ kind: "ack", mid });
    announce("received", item);
  }

  // Only plain images are previewed. Everything else is saved as raw bytes,
  // so a received HTML or SVG file can never run inside the extension.
  const isPicture = (type) => /^image\/(png|jpeg|gif|webp)$/.test(type);
  const kindOf = (type) => (isPicture(type) ? type : "application/octet-stream");

  function el(tag, props = {}) { return Object.assign(document.createElement(tag), props); }
  const sizeOf = (n) => (n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1) + " MB");
  const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const day = (t) => new Date(t).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });

  let lastDay = "";
  function show(item) {
    if (day(item.time) !== lastDay) {
      lastDay = day(item.time);
      $("list").append(el("li", { className: "day", textContent: lastDay }));
    }
    const li = el("li", { className: "msg " + item.dir });
    const meta = el("div", { className: "meta" });
    // Saved and previewed under a safe type, whichever side it came from
    const blob = item.kind === "text" ? new Blob([item.text], { type: "text/plain" }) : item.blob && new Blob([item.blob], { type: kindOf(item.type) });
    const url = blob ? URL.createObjectURL(blob) : "";
    if (item.kind === "text") {
      li.append(el("pre", { textContent: item.text }));
      action(meta, "Copy", (b) => copy(b, () => navigator.clipboard.writeText(item.text)));
    } else {
      if (url && isPicture(item.type)) li.append(el("img", { src: url, alt: item.name }));
      li.append(el("b", { textContent: item.name }), el("small", { textContent: sizeOf(item.blob ? item.blob.size : item.size || 0) }));
      // a clipboard can hold a picture, not any other file
      if (url && isPicture(item.type) && window.ClipboardItem) action(meta, "Copy", (b) => copy(b, () => navigator.clipboard.write([new ClipboardItem({ "image/png": asPng(blob) })])));
    }
    if (url) action(meta, "Save", () => el("a", { href: url, download: item.kind === "text" ? "message-" + item.time + ".txt" : item.name }).click());
    action(meta, "Delete", (b) => {
      if (b.textContent === "Delete") {
        b.textContent = "Tap again to delete";
        setTimeout(() => { b.textContent = "Delete"; }, 3000);
      } else remove(item);
    });
    const resend = item.dir === "out" ? action(meta, "Resend", () => transmit(item)) : null;
    if (item.dir === "in" && item.mid) seen.add(item.mid);
    const state = el("span");
    li.append(meta, state);
    state.className = "when";
    $("list").append(li);
    views.set(item, { li, state, url, resend });
    label(item);
    $("empty").hidden = true;
    $("clear").hidden = false;
    $("chat").scrollTop = $("chat").scrollHeight;
  }

  function action(row, name, run) {
    const b = el("button", { type: "button", textContent: name });
    b.onclick = () => run(b);
    row.append(b);
    return b;
  }

  async function copy(button, write) {
    try { await write(); button.textContent = "Copied"; }
    catch { button.textContent = "Couldn't copy"; }
    setTimeout(() => { button.textContent = "Copy"; }, 2000);
  }

  async function asPng(blob) {
    if (blob.type === "image/png") return blob;
    const picture = await createImageBitmap(blob);
    const canvas = el("canvas", { width: picture.width, height: picture.height });
    canvas.getContext("2d").drawImage(picture, 0, 0);
    return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("no picture"))), "image/png"));
  }

  // Removes it from this device only
  function remove(item) {
    const v = views.get(item);
    if (!v) return;
    item.gone = true;
    views.delete(item);
    v.li.remove();
    if (v.url) URL.revokeObjectURL(v.url);
    item.saved.then((copy) => copy && H.remove(copy.id)).catch(() => {});
    for (const head of $("list").querySelectorAll(".day")) {
      if (!head.nextElementSibling || head.nextElementSibling.matches(".day")) head.remove();
    }
    const last = [...views.keys()].pop();
    lastDay = last ? day(last.time) : "";
    $("empty").hidden = !!last;
    $("clear").hidden = !last;
  }

  function label(item) {
    const v = views.get(item);
    if (!v) return;
    const words = item.dir === "out" ? { sending: "Sending…", sent: "Delivered", failed: "Not delivered", waiting: "Waiting to send" }[item.state] : "";
    v.state.textContent = clock(item.time) + (words ? " · " + words : "");
    if (v.resend) v.resend.hidden = item.state !== "failed" && item.state !== "waiting";
  }

  // Shown at once; storing follows, so a full or blocked store never holds up a transfer
  function keep(item) {
    item.time = Date.now();
    show(item);
    const copy = { ...item };
    item.blob = copy.blob;
    item.saved = H.add(copy).then(() => copy).catch(() => null);
    return item;
  }

  function update(item, state) {
    item.state = state;
    label(item);
    item.saved.then((copy) => { if (copy && !item.gone) { copy.state = state; copy.mid = item.mid; return H.put(copy); } }).catch(() => {});
  }

  function deliver(text) {
    transmit(keep({ dir: "out", kind: "text", mid: crypto.randomUUID(), text, state: "waiting" }));
  }

  function sendText() {
    const text = $("text").value;
    if (!text.trim() || !conn) return;
    deliver(text);
    $("text").value = "";
    grow();
  }

  async function sendFiles(files) {
    for (const f of files) {
      if (f.size > MAX) { say(f.name + " is over 100 MB"); continue; }
      transmit(keep({ dir: "out", kind: "file", mid: crypto.randomUUID(), name: f.name, type: f.type, blob: f, state: "waiting" }));
    }
  }

  const grow = () => { const t = $("text"); t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
  $("composer").onsubmit = (e) => { e.preventDefault(); sendText(); };
  $("text").oninput = grow;
  // Enter sends on the computer; on the phone it starts a new line
  $("text").onkeydown = (e) => { if (isPC && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendText(); } };
  for (const input of document.querySelectorAll("input[type=file]")) {
    input.onchange = () => { const files = [...input.files]; input.value = ""; sendFiles(files); };
  }
  $("paste").onclick = async () => {
    $("text").focus();
    try {
      const text = await navigator.clipboard.readText();
      if (!text) { say("The clipboard has no text. To send a copied picture, press Ctrl+V."); return; }
      $("text").setRangeText(text, $("text").selectionStart, $("text").selectionEnd, "end");
      grow();
    } catch { say(isPC ? "Press Ctrl+V to paste." : "Press and hold the message box to paste."); }
  };
  // Pasted or dropped files are sent like picked ones
  document.addEventListener("paste", (e) => {
    const files = [...(e.clipboardData?.files || [])];
    if (files.length && conn) { e.preventDefault(); sendFiles(files); }
  });
  document.addEventListener("dragover", (e) => { e.preventDefault(); document.body.classList.toggle("over", !!conn); });
  document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) document.body.classList.remove("over"); });
  document.addEventListener("drop", (e) => {
    e.preventDefault();
    document.body.classList.remove("over");
    if (conn) sendFiles([...(e.dataTransfer?.files || [])]);
  });

  // What the share menu handed over. It waits for a tap, because a web page could also post to the app.
  async function showShared() {
    const entries = await window.DropShare.all().catch(() => []);
    $("shared").hidden = !entries.length;
    $("sharedList").textContent = entries.map((e) => (e.file ? e.file.name + " · " + sizeOf(e.file.size) : e.text)).join("\n");
  }
  $("sharedSend").onclick = async () => {
    if (!conn) return;
    $("sharedSend").disabled = true;
    const entries = await window.DropShare.all();
    if (!conn) return;
    await window.DropShare.clear();
    $("shared").hidden = true;
    for (const e of entries) if (e.text) deliver(e.text);
    await sendFiles(entries.filter((e) => e.file).map((e) => e.file));
  };
  $("sharedDrop").onclick = () => window.DropShare.clear().then(showShared);

  // Scanning from inside the app, so there is no need to leave for the camera
  let camera = null;
  function stopScan() {
    camera?.getTracks().forEach((t) => t.stop());
    camera = null;
    $("scanner").hidden = true;
  }
  async function scan() {
    if (!window.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) { say("This browser can't scan. Use your phone's camera instead."); return; }
    try {
      camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      $("scanner").hidden = false;
      $("video").srcObject = camera;
      await $("video").play();
      const reader = new window.BarcodeDetector({ formats: ["qr_code"] });
      while (camera) {
        const found = await reader.detect($("video")).catch(() => []);
        const id = found.map((c) => /^https:\/\/[^#]+#(drop-[0-9a-f]{32})$/.exec(c.rawValue)).find(Boolean)?.[1];
        if (id) {
          stopScan();
          localStorage.setItem("drop-host", id);
          history.replaceState(null, "", "#" + id);
          location.reload();
          return;
        }
        await new Promise((r) => setTimeout(r, 250));
      }
    } catch {
      stopScan();
      say("Camera not available. Allow camera access, or use your phone's camera.");
    }
  }

  function installable() {
    navigator.serviceWorker?.register("sw.js").catch(() => {});
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      $("install").hidden = false;
      $("install").onclick = () => { $("install").hidden = true; e.prompt(); };
    });
    $("scan").onclick = scan;
    $("scanClose").onclick = stopScan;
    $("retry").onclick = () => location.reload();
    showShared();
  }

  $("clear").onclick = () => {
    if (!window.confirm("Clear the history on this device? Received files you haven't saved will be lost.")) return;
    H.clear().catch(() => {});
    for (const [item, v] of views) { item.gone = true; if (v.url) URL.revokeObjectURL(v.url); }
    views.clear();
    waiting.length = 0;
    lastDay = "";
    $("list").textContent = "";
    $("empty").hidden = false;
    $("clear").hidden = true;
  };

  function showPairing() {
    if (conn) return;
    // the number makes a phone fetch the page again instead of showing a saved older one; raise it with index.html's
    const link = phonePage + "?v=6#" + hostId;
    const qr = qrcode(0, "M");
    qr.addData(link);
    qr.make();
    // Markup comes from the QR library only, never from received data.
    $("qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    $("copyLink").onclick = () => navigator.clipboard.writeText(link).then(() => say("Link copied"));
    $("pair").hidden = false;
    $("chat").scrollTop = 0; // history sits below the code
  }

  // Inside Sharpt the page follows the panel's light or dark theme, also when it changes later
  if (isPC) {
    $("camera").hidden = true;
    $("reset").hidden = false;
    $("reset").onclick = () => { localStorage.removeItem("drop-id"); localStorage.removeItem("drop-paired"); location.reload(); };
    // (only inside a frame: watching its own element would set the value it watches, for ever)
    if (window.parent !== window) try {
      const host = window.parent.document.documentElement;
      const follow = () => { document.documentElement.dataset.theme = host.dataset.theme || ""; };
      new MutationObserver(follow).observe(host, { attributes: true, attributeFilter: ["data-theme"] });
      follow();
    } catch { /* opened on its own */ }
  }
  if (!isPC) installable();
  setReady(false);
  $("pair").hidden = true;
  // Earlier items first, then connect, so that new ones land after them
  H.all().then((items) => {
    for (const item of items) {
      if (item.state === "sending") item.state = "failed";
      item.saved = Promise.resolve(item);
      show(item);
    }
  }).catch(() => {}).then(() => {
    // Until the phone page is hosted and named in config.js, no code is shown: it would send the pairing id to someone else's address
    if (isPC && (!/^https:\/\//.test(phonePage) || /YOUR-NAME/i.test(phonePage))) { say("Set up first: put your phone page's https address in drop/config.js."); $("composer").hidden = true; return; }
    if (!isPC && !/^drop-[0-9a-f]{32}$/.test(hostId)) say("Scan the QR code shown in the side panel.");
    else start();
  });
})();
