/* =========================================================
   Listen mode: the site reads itself aloud (Web Speech API,
   built into the browser: free, offline, no server).
   - [data-listen="about"]  reads the About bio
   - [data-listen="panel"]  reads the open project's case study
   Each word lights up as it's spoken. Where a browser doesn't
   report word timing, the current sentence lights up instead.
   A small player offers pause, speed and stop.
   API: SiteListen.read("about"|"panel"), .stop(), .pause(), .reading()
   ========================================================= */
(function () {
  "use strict";

  var synth = window.speechSynthesis;
  var SU = window.SpeechSynthesisUtterance;
  if (!synth || !SU) { window.SiteListen = { read: function () {}, stop: function () {}, pause: function () {}, reading: function () { return false; }, available: false }; return; }

  // Show the Listen buttons only where speech works
  function showButtons(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll("[data-listen]"), function (b) { b.hidden = false; });
  }
  showButtons();

  /* ---------- Voice ---------- */
  var voice = null;
  function pickVoice() {
    var vs = synth.getVoices().filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    if (!vs.length) return;
    var score = function (v) {
      var s = 0, n = v.name;
      if (/natural|neural|premium|enhanced/i.test(n)) s += 50;
      if (/^en-US/i.test(v.lang)) s += 10;
      if (/aria|jenny|ava|emma|samantha|guy|andrew|brian|zira|david/i.test(n)) s += 8;
      if (v.localService) s += 5; // local voices report word timing more reliably
      if (/google/i.test(n)) s += 3;
      return s;
    };
    vs.sort(function (a, b) { return score(b) - score(a); });
    voice = vs[0];
  }
  pickVoice();
  if ("onvoiceschanged" in synth) synth.addEventListener("voiceschanged", pickVoice);

  /* ---------- Player ---------- */
  var player = document.createElement("div");
  player.className = "lp";
  player.setAttribute("role", "region");
  player.setAttribute("aria-label", "Read aloud player");
  player.hidden = true;
  player.innerHTML =
    '<span class="lp-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    '<span class="lp-label"><small>Reading</small><b class="lp-title"></b></span>' +
    '<button type="button" class="lp-btn lp-pause" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="lp-ic-pause" d="M8 5v14M16 5v14"/><path class="lp-ic-play" d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z"/></svg></button>' +
    '<button type="button" class="lp-btn lp-speed" aria-label="Reading speed">1×</button>' +
    '<button type="button" class="lp-btn lp-stop" aria-label="Stop reading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  document.body.appendChild(player);
  var titleEl = player.querySelector(".lp-title");
  var pauseBtn = player.querySelector(".lp-pause");
  var speedBtn = player.querySelector(".lp-speed");
  var SPEEDS = [1, 1.25, 1.5], speedIdx = 0;

  /* ---------- Reading state ---------- */
  var job = null; // { parts:[{el, original, words:[{span,start}], sentences:[{text, base, from, to}]}], p, s, source, paused }

  // Turn an element's text into word spans and sentence ranges
  function prepare(el) {
    var original = el.textContent;
    var text = original.replace(/\s+/g, " ").trim();
    if (!text) return null;
    el.textContent = "";
    var words = [], re = /\S+/g, m, last = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      var sp = document.createElement("span");
      sp.className = "lw";
      sp.textContent = m[0];
      el.appendChild(sp);
      words.push({ span: sp, start: m.index, end: m.index + m[0].length });
      last = m.index + m[0].length;
    }
    // Sentences, built from the words so abbreviations like "M.S.", "Prof."
    // or "U.S." don't end one. (Short utterances also avoid Chrome cutting
    // long speech off.)
    var ABBR = /^(?:[A-Za-z]\.){1,4}$|^(?:Dr|Mr|Mrs|Ms|Prof|Sr|Jr|St|vs|etc|Inc|Ltd|No|approx|e\.g|i\.e)\.$/i;
    var sentences = [], from = 0;
    words.forEach(function (w, i) {
      var tok = text.slice(w.start, w.end).replace(/["”’)\]]+$/, "");
      var next = words[i + 1];
      var ends = /[.!?]$/.test(tok) && !ABBR.test(tok) && (!next || /^["“‘(]?[A-Z0-9]/.test(text.slice(next.start, next.end)));
      if (ends || !next) {
        sentences.push({ text: text.slice(words[from].start, w.end), base: words[from].start, from: from, to: i });
        from = i + 1;
      }
    });
    el.classList.add("lw-host");
    return { el: el, original: original, words: words, sentences: sentences };
  }

  function restore(part) {
    part.el.textContent = part.original;
    part.el.classList.remove("lw-host");
  }

  var lit = [];
  function unlight() { lit.forEach(function (s) { s.classList.remove("lw-on", "lw-sent"); }); lit = []; }
  function lightSentence(part, s) {
    unlight();
    for (var i = s.from; i <= s.to && i >= 0; i++) { part.words[i].span.classList.add("lw-sent"); lit.push(part.words[i].span); }
  }
  function lightWord(part, idx) {
    lit.forEach(function (s) { s.classList.remove("lw-on"); });
    var w = part.words[idx];
    if (!w) return;
    w.span.classList.add("lw-on");
    lit.push(w.span);
    // keep the spoken word in view
    var r = w.span.getBoundingClientRect(), vh = window.innerHeight;
    if (r.top < 70 || r.bottom > vh - 110) w.span.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function speakNext() {
    if (!job) return;
    var part = job.parts[job.p];
    if (!part) { finish(); return; }
    var s = part.sentences[job.s];
    if (!s) { job.p++; job.s = 0; speakNext(); return; }
    if (!part.el.isConnected) { stop(); return; } // its panel was closed
    var u = new SU(s.text);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
    u.rate = SPEEDS[speedIdx];
    u.pitch = 1;
    var mine = job;
    u.onstart = function () { if (job === mine) lightSentence(part, s); };
    u.onboundary = function (e) {
      if (job !== mine || (e.name && e.name !== "word")) return;
      var at = s.base + e.charIndex;
      for (var i = s.from; i <= s.to; i++) {
        if (part.words[i].start <= at && at < part.words[i].end + 1) { lightWord(part, i); break; }
      }
    };
    u.onend = function () { if (job !== mine) return; job.s++; speakNext(); };
    u.onerror = function (e) { if (job !== mine || e.error === "interrupted" || e.error === "canceled") return; job.s++; speakNext(); };
    synth.speak(u);
  }

  function finish() {
    var j = job;
    job = null;
    unlight();
    if (j) j.parts.forEach(restore);
    player.classList.remove("show", "paused");
    setTimeout(function () { if (!job) player.hidden = true; }, 260);
    document.body.classList.remove("is-reading");
    Array.prototype.forEach.call(document.querySelectorAll("[data-listen]"), function (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); });
  }
  function stop() { synth.cancel(); finish(); }

  function targets(source) {
    if (source === "about") {
      var bio = document.querySelector("[data-decode]");
      if (!bio) return { els: [], title: "" };
      // The bio decodes from "raw CSV" on scroll: read the visible clean text
      var shown = bio.querySelector('[aria-hidden="true"] > span');
      return { els: [shown || bio], title: "About Harshil", wait: bio.querySelector(".decode-raw") };
    }
    if (source === "panel") {
      var body = document.getElementById("pjPanelBody");
      if (!body) return { els: [], title: "" };
      var els = [body.querySelector(".pj-panel-title"), body.querySelector(".pj-panel-lede")];
      Array.prototype.forEach.call(body.querySelectorAll("section"), function (sec) {
        var h = sec.querySelector("h3");
        if (h && /^(The problem|What I built|Results)$/i.test(h.textContent.trim())) {
          Array.prototype.forEach.call(sec.querySelectorAll("p, li"), function (x) { els.push(x); });
        }
      });
      var t = body.querySelector(".pj-panel-title");
      return { els: els.filter(Boolean), title: t ? t.textContent : "This project" };
    }
    return { els: [], title: "" };
  }

  function read(source, triggerBtn) {
    if (job && job.source === source) { stop(); return; } // same button again = stop
    if (job) stop();
    var t = targets(source);
    if (!t.els.length) return;
    // If the About bio is still "decoding", let it finish first
    var raw = t.wait;
    if (raw && raw.textContent) {
      var tries = 0;
      (function waitDecode() {
        if (!raw.textContent || ++tries > 30) start(source, t, triggerBtn); else setTimeout(waitDecode, 100);
      })();
      return;
    }
    start(source, t, triggerBtn);
  }

  function start(source, t, triggerBtn) {
    synth.cancel();
    var parts = t.els.map(prepare).filter(Boolean);
    if (!parts.length) return;
    job = { parts: parts, p: 0, s: 0, source: source };
    titleEl.textContent = t.title;
    player.hidden = false;
    player.classList.remove("paused");
    requestAnimationFrame(function () { player.classList.add("show"); });
    document.body.classList.add("is-reading");
    Array.prototype.forEach.call(document.querySelectorAll('[data-listen="' + source + '"]'), function (b) { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); });
    pauseBtn.setAttribute("aria-label", "Pause");
    // Pause the mic if it's listening, so the two don't talk over each other
    speakNext();
  }

  function pause() {
    if (!job) return;
    if (synth.paused || job.paused) {
      job.paused = false; player.classList.remove("paused"); pauseBtn.setAttribute("aria-label", "Pause");
      synth.resume();
      // Some browsers drop the queue on resume: continue from this sentence
      setTimeout(function () { if (job && !synth.speaking) speakNext(); }, 250);
    } else {
      job.paused = true; player.classList.add("paused"); pauseBtn.setAttribute("aria-label", "Resume");
      synth.pause();
    }
  }

  pauseBtn.addEventListener("click", pause);
  player.querySelector(".lp-stop").addEventListener("click", stop);
  speedBtn.addEventListener("click", function () {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    speedBtn.textContent = SPEEDS[speedIdx] + "×";
    // apply from the current sentence onward
    // (a fresh job object, so events from the cancelled sentence are ignored)
    if (job && !job.paused) { var j = job; job = { parts: j.parts, p: j.p, s: j.s, source: j.source }; synth.cancel(); speakNext(); }
  });

  // Listen buttons (also ones added later, like inside a case-study panel)
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-listen]");
    if (!b) return;
    e.preventDefault();
    read(b.getAttribute("data-listen"), b);
  });

  // Leaving the page, or closing the panel that's being read, stops reading
  window.addEventListener("pagehide", function () { synth.cancel(); });
  window.addEventListener("hashchange", function () { if (job && job.source === "panel") stop(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && job && !e.defaultPrevented && !document.querySelector("dialog[open]")) stop(); });

  window.SiteListen = {
    available: true,
    read: read,
    stop: function () { if (job) stop(); },
    pause: function () { if (job && !job.paused) pause(); },
    reading: function () { return !!job; },
    showButtons: showButtons
  };
})();
