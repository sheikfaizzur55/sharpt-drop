// Sharpt Drop Voice & Transcript Mode: zero-cost native Web Speech API (SpeechRecognition + SpeechSynthesis).
// Works live on Android Chrome, desktop Chrome/Edge, and Safari with graceful fallback on unsupported browsers.
(() => {
  "use strict";
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const SS = window.speechSynthesis || null;
  const LANG_KEY = "sharpt-voice-lang";
  const AUTO_SPEAK_KEY = "sharpt-voice-autospeak";
  const LANGS = [
    ["en-IN", "English (IN)"],
    ["en-US", "English (US)"],
    ["ta-IN", "Tamil"],
    ["hi-IN", "Hindi"]
  ];

  let rec = null;
  let listening = false;
  let speaking = false;
  let lang = "en-IN";
  let autoSpeak = true;
  try {
    lang = localStorage.getItem(LANG_KEY) || "en-IN";
    const a = localStorage.getItem(AUTO_SPEAK_KEY);
    if (a != null) autoSpeak = a === "1";
  } catch {}

  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const ICO_MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>';
  const ICO_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>';
  const ICO_WAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>';

  function stopSpeaking() {
    if (!SS) return;
    try { SS.cancel(); } catch {}
    speaking = false;
  }

  function speak(text, onState) {
    if (!SS || !text) return false;
    stopSpeaking();
    const clean = String(text).replace(/[*_`#>]+/g, "").replace(/\s+/g, " ").trim().slice(0, 1500);
    if (!clean) return false;
    try {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang;
      u.rate = 1.02;
      u.onstart = () => { speaking = true; onState && onState("speaking"); };
      u.onend = () => { speaking = false; onState && onState("idle"); };
      u.onerror = () => { speaking = false; onState && onState("idle"); };
      SS.speak(u);
      return true;
    } catch {
      speaking = false;
      return false;
    }
  }

  function stopListen() {
    listening = false;
    if (rec) {
      try { rec.onresult = null; rec.onerror = null; rec.onend = null; rec.stop(); } catch {}
      rec = null;
    }
  }

  function startListen({ onInterim, onFinal, onError, onEnd, continuous = false }) {
    if (!SR) {
      onError && onError("Live mic isn't supported in this browser. Use the keyboard mic button to dictate.");
      return false;
    }
    stopSpeaking();
    stopListen();
    try {
      rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = !!continuous;
      rec.maxAlternatives = 1;
      let finalText = "";
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i][0]?.transcript || "";
          // Android Chrome can repeat everything said so far in each new result: that replaces the text, it isn't added to it
          const said = finalText.trim().toLowerCase(), now = piece.trim().toLowerCase();
          if (said && now.startsWith(said + " ")) { finalText = ""; interim = ""; }
          if (e.results[i].isFinal) finalText += piece.trim() + " ";
          else interim += piece;
        }
        const combined = (finalText + interim).trim();
        onInterim && onInterim(combined, !interim && !!finalText.trim());
        if (!continuous && !interim && finalText.trim()) {
          const done = finalText.trim();
          finalText = "";
          onFinal && onFinal(done);
        }
      };
      rec.onerror = (e) => {
        listening = false;
        const msg = e.error === "not-allowed" ? "Allow microphone permission in your browser to talk to Sharpt."
          : e.error === "no-speech" ? "Didn't catch anything — tap the mic and try again."
            : "Mic error: " + e.error;
        onError && onError(msg);
      };
      rec.onend = () => {
        listening = false;
        if (continuous && finalText.trim()) {
          const done = finalText.trim();
          finalText = "";
          onFinal && onFinal(done);
        }
        onEnd && onEnd();
      };
      listening = true;
      rec.start();
      return true;
    } catch (err) {
      listening = false;
      onError && onError("Could not start microphone.");
      return false;
    }
  }

  // Full-screen Voice Mode overlay with live transcript captions & hands-free talk loop
  let overlay = null, orbBtn = null, statusTxt = null, youTxt = null, botTxt = null, langSel = null, speakChk = null;
  let sendHook = null;

  function setVoiceState(st, label) {
    if (!overlay) return;
    overlay.dataset.vstate = st;
    if (statusTxt) statusTxt.textContent = label || (st === "listening" ? "Listening…" : st === "thinking" ? "Thinking on your PC…" : st === "speaking" ? "Speaking…" : "Tap the mic to talk");
    if (orbBtn) {
      orbBtn.innerHTML = st === "listening" || st === "speaking" ? ICO_STOP : ICO_MIC;
      orbBtn.setAttribute("aria-label", st === "listening" ? "Stop listening" : st === "speaking" ? "Stop speaking" : "Start listening");
    }
  }

  function buildOverlay() {
    overlay = el("div", "v-overlay");
    overlay.hidden = true;
    overlay.dataset.vstate = "idle";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Voice mode");

    const top = el("div", "v-top");
    top.append(el("strong", null, "Voice mode"));
    langSel = el("select", "v-lang");
    LANGS.forEach(([v, l]) => { const o = el("option", null, l); o.value = v; if (v === lang) o.selected = true; langSel.append(o); });
    langSel.onchange = () => { lang = langSel.value; try { localStorage.setItem(LANG_KEY, lang); } catch {} };
    const closeBtn = el("button", "r-btn is-sm", "Done"); closeBtn.type = "button";
    closeBtn.onclick = closeOverlay;
    top.append(langSel, closeBtn);

    const mid = el("div", "v-mid");
    statusTxt = el("p", "v-status", "Tap the mic to talk");
    youTxt = el("p", "v-you", "");
    botTxt = el("p", "v-bot", "");
    orbBtn = el("button", "v-orb"); orbBtn.type = "button"; orbBtn.innerHTML = ICO_MIC;
    orbBtn.setAttribute("aria-label", "Start listening");
    orbBtn.onclick = toggleVoiceTurn;
    mid.append(orbBtn, statusTxt, youTxt, botTxt);

    const botBar = el("label", "v-toggle");
    speakChk = el("input"); speakChk.type = "checkbox"; speakChk.checked = autoSpeak;
    speakChk.onchange = () => { autoSpeak = speakChk.checked; try { localStorage.setItem(AUTO_SPEAK_KEY, autoSpeak ? "1" : "0"); } catch {} };
    botBar.append(speakChk, el("span", null, "Read Sharpt's replies aloud"));

    overlay.append(top, mid, botBar);
    document.body.append(overlay);
  }

  function toggleVoiceTurn() {
    if (speaking) { stopSpeaking(); setVoiceState("idle"); return; }
    if (listening) { stopListen(); setVoiceState("idle"); return; }
    youTxt.textContent = "";
    setVoiceState("listening", "Listening…");
    startListen({
      continuous: false,
      onInterim: (t) => { youTxt.textContent = t; },
      onFinal: async (finalLine) => {
        youTxt.textContent = finalLine;
        if (!sendHook) { setVoiceState("idle"); return; }
        setVoiceState("thinking", "Thinking on your PC…");
        try {
          const replyText = await sendHook(finalLine);
          if (!overlay || overlay.hidden) return;
          botTxt.textContent = replyText || "";
          if (autoSpeak && replyText && speak(replyText, (st) => setVoiceState(st))) return;
          setVoiceState("idle", "Tap the mic to reply");
        } catch (err) {
          setVoiceState("idle", (err && err.message) || "Something went wrong.");
        }
      },
      onError: (msg) => setVoiceState("idle", msg),
      onEnd: () => { if (overlay && overlay.dataset.vstate === "listening") setVoiceState("idle"); }
    });
  }

  let voiceHistoryPushed = false;
  let voiceClosingFromPop = false;

  function openOverlay(onSend) {
    sendHook = onSend;
    if (!overlay) buildOverlay();
    botTxt.textContent = "";
    youTxt.textContent = "";
    const wasHidden = overlay.hidden;
    overlay.hidden = false;
    if (wasHidden && !voiceHistoryPushed) {
      voiceHistoryPushed = true;
      try { history.pushState({ sharptVoice: true }, ""); } catch { /* ignore */ }
    }
    setVoiceState("idle");
    if (SR) setTimeout(() => { if (!overlay.hidden && overlay.dataset.vstate === "idle") toggleVoiceTurn(); }, 180);
    else setVoiceState("idle", "Live mic isn't supported in this browser. Read-aloud still works on replies.");
  }

  function closeOverlay() {
    stopListen();
    stopSpeaking();
    if (overlay) overlay.hidden = true;
    if (voiceHistoryPushed) {
      voiceHistoryPushed = false;
      if (!voiceClosingFromPop && history.state && history.state.sharptVoice) {
        try { history.back(); } catch { /* ignore */ }
      }
    }
    voiceClosingFromPop = false;
  }

  addEventListener("popstate", () => {
    if (overlay && !overlay.hidden) {
      voiceClosingFromPop = true;
      closeOverlay();
    }
  });

  window.SharptVoice = {
    supported: () => !!SR,
    canSpeak: () => !!SS,
    isListening: () => listening,
    isSpeaking: () => speaking,
    speak,
    stopSpeaking,
    startListen,
    stopListen,
    openOverlay,
    closeOverlay,
    ICO_MIC,
    ICO_WAVE,
    ICO_STOP
  };
})();
