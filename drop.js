(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const MAX = 100 * 1024 * 1024; // files are held in memory
  const { phonePage, server } = window.DROP_CONFIG;

  // Inside the extension this page is the receiver; on the web it is the phone.
  const isPC = location.protocol === "chrome-extension:";
  const hostId = isPC ? loadId() : location.hash.slice(1);
  let peer, conn, busy = 0;

  const say = (msg) => { $("status").textContent = msg; };

  function loadId() {
    let id = localStorage.getItem("drop-id");
    if (!id) {
      id = "drop-" + crypto.randomUUID().replace(/-/g, "");
      localStorage.setItem("drop-id", id);
    }
    return id;
  }

  function setReady(ready) {
    $("sendText").disabled = !ready;
    $("file").disabled = !ready;
    $("file").parentElement.classList.toggle("off", !ready);
    if (isPC) $("pair").hidden = ready;
  }

  function start() {
    peer = isPC ? new Peer(hostId, server) : new Peer(server);

    peer.on("open", () => {
      if (isPC) { say("Waiting for your phone…"); showPairing(); }
      else connect();
    });
    if (isPC) peer.on("connection", attach);

    peer.on("disconnected", () => { if (!peer.destroyed) setTimeout(() => peer.disconnected && !peer.destroyed && peer.reconnect(), 2000); });
    peer.on("error", (err) => {
      if (err.type === "peer-unavailable") say("PC not found. Open Drop in the side panel, then reload this page.");
      else if (err.type === "unavailable-id") say("Drop is already open in another window. Close it there and reopen this.");
      else say("Connection problem: " + err.type);
    });
  }

  function connect() {
    say("Connecting to your PC…");
    attach(peer.connect(hostId, { reliable: true }));
  }

  function attach(c) {
    c.on("open", () => {
      if (conn && conn !== c) conn.close();
      conn = c;
      setReady(true);
      say(isPC ? "Phone connected" : "Connected to your PC");
    });
    c.on("data", receive);
    c.on("close", () => {
      if (conn !== c) return;
      conn = null;
      setReady(false);
      say(isPC ? "Phone disconnected. Waiting…" : "Disconnected. Reload to reconnect.");
    });
    c.on("error", (err) => say("Transfer problem: " + err.type));
  }

  function receive(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.kind === "ack") { busy = Math.max(0, busy - 1); say(busy ? "Sending…" : "Delivered"); return; }
    if (msg.kind === "text" && typeof msg.text === "string") addText(msg.text);
    else if (msg.kind === "file" && msg.data) addFile(msg);
    else return;
    conn.send({ kind: "ack" });
  }

  function el(tag, props = {}) { return Object.assign(document.createElement(tag), props); }

  function addText(text) {
    const li = el("li");
    const copy = el("button", { textContent: "Copy" });
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; }
      catch { copy.textContent = "Select the text and copy"; }
    };
    li.append(el("pre", { textContent: text }), copy);
    $("list").prepend(li);
  }

  function addFile({ name, type, data }) {
    name = String(name || "file");
    // Only plain images are previewed. Everything else is saved as raw bytes,
    // so a received HTML or SVG file can never run inside the extension.
    const preview = /^image\/(png|jpeg|gif|webp)$/.test(type);
    const blob = new Blob([data], { type: preview ? type : "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const li = el("li");
    if (preview) li.append(el("img", { src: url, alt: name }));
    li.append(el("small", { textContent: `${name} · ${(blob.size / 1048576).toFixed(2)} MB` }));
    const save = el("button", { textContent: "Save", className: "main" });
    save.onclick = () => el("a", { href: url, download: name }).click();
    li.append(save);
    $("list").prepend(li);
  }

  $("sendText").onclick = () => {
    const text = $("text").value;
    if (!text.trim() || !conn) return;
    busy++; say("Sending…");
    conn.send({ kind: "text", text });
    $("text").value = "";
  };

  $("file").onchange = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    for (const f of files) {
      if (f.size > MAX) { say(f.name + " is over 100 MB"); continue; }
      const data = await f.arrayBuffer();
      if (!conn) { say("Not connected. " + f.name + " was not sent."); return; }
      busy++; say("Sending " + f.name + "…");
      conn.send({ kind: "file", name: f.name, type: f.type, data });
    }
  };

  function showPairing() {
    if (conn) return;
    const link = phonePage + "#" + hostId;
    const qr = qrcode(0, "M");
    qr.addData(link);
    qr.make();
    // Markup comes from the QR library only, never from received data.
    $("qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    $("copyLink").onclick = () => navigator.clipboard.writeText(link).then(() => say("Link copied"));
    $("reset").onclick = () => { localStorage.removeItem("drop-id"); location.reload(); };
    $("pair").hidden = false;
  }

  // Inside Sharpt the page follows the panel's light or dark theme
  try { if (isPC) document.documentElement.dataset.theme = window.parent.document.documentElement.dataset.theme || ""; } catch { /* opened on its own */ }
  setReady(false);
  $("pair").hidden = true;
  // Until the phone page is hosted and named in config.js, no code is shown: it would send the pairing id to someone else's address
  if (isPC && (!/^https:\/\//.test(phonePage) || /YOUR-NAME/i.test(phonePage))) { say("Set up first: put your phone page's https address in drop/config.js."); $("composer").hidden = true; return; }
  if (!isPC && !/^drop-[0-9a-f]{32}$/.test(hostId)) say("Scan the QR code shown in the side panel.");
  else start();
})();
