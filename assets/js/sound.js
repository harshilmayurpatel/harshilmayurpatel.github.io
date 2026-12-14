/* =========================================================
   UI sounds: tiny tones made in the browser (Web Audio API),
   so there are no audio files to download.
   - On by default, but quiet and short. Muted with the speaker
     button in the header; the choice lasts for this visit.
   - Browsers only allow sound after a click or tap, and every
     sound here answers one, so nothing ever plays on its own.
   API: SiteSound.play(name), SiteSound.on(), SiteSound.set(bool)
   ========================================================= */
(function () {
  "use strict";

  var AC = window.AudioContext || window.webkitAudioContext;
  var btn = document.getElementById("soundToggle");
  if (!AC) { if (btn) btn.hidden = true; window.SiteSound = { play: function () {}, on: function () { return false; }, set: function () {} }; return; }

  var KEY = "sound";
  var enabled = true;
  try { enabled = sessionStorage.getItem(KEY) !== "off"; } catch (e) {}

  var ctx = null, master = null, noiseBuf = null;
  function audio() {
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55; // overall level; each sound is quiet on top of this
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function noise() {
    if (noiseBuf) return noiseBuf;
    var len = Math.floor(ctx.sampleRate * 0.6);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  // One soft tone: frequency glide f1 -> f2, quick attack, smooth release
  function tone(f1, f2, dur, vol, type, delay) {
    var c = audio(), t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f1, t);
    if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  var SOUNDS = {
    // buttons and links: barely-there tick
    tick: function () { tone(1500, 1150, 0.035, 0.05, "sine"); },
    // speaker turned on
    toggle: function () { tone(660, 660, 0.06, 0.06, "triangle"); tone(990, 990, 0.07, 0.05, "triangle", 0.06); },
    // theme ripple: filtered air sweeping up, then settling
    whoosh: function () {
      var c = audio(), t = c.currentTime;
      var src = c.createBufferSource(); src.buffer = noise();
      var f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.1;
      f.frequency.setValueAtTime(350, t);
      f.frequency.exponentialRampToValueAtTime(2600, t + 0.22);
      f.frequency.exponentialRampToValueAtTime(700, t + 0.5);
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t); src.stop(t + 0.55);
    },
    // surprise: bright three-note chime (C6 E6 G6)
    chime: function () {
      [1046.5, 1318.5, 1568].forEach(function (f, i) {
        tone(f, f, 0.55, 0.055, "sine", i * 0.11);
        tone(f * 2, f * 2, 0.3, 0.012, "sine", i * 0.11); // a little sparkle on top
      });
    },
    // search opens
    pop: function () { tone(520, 880, 0.07, 0.06, "sine"); },
    // Ask my AI finished answering
    ding: function () { tone(880, 880, 0.45, 0.045, "sine"); tone(1760, 1760, 0.3, 0.012, "sine"); },
    // mic starts / stops listening
    micOn: function () { tone(600, 600, 0.06, 0.05, "sine"); tone(900, 900, 0.08, 0.05, "sine", 0.07); },
    micOff: function () { tone(900, 900, 0.06, 0.05, "sine"); tone(600, 600, 0.08, 0.05, "sine", 0.07); }
  };

  var told = false;
  try { told = sessionStorage.getItem("soundTold") === "1"; } catch (e) {}

  function play(name) {
    if (!enabled || !SOUNDS[name]) return;
    try { SOUNDS[name](); } catch (e) { return; }
    // First sound of the visit: say once that sound is on, and how to mute it
    if (!told) {
      told = true;
      try { sessionStorage.setItem("soundTold", "1"); } catch (e) {}
      setTimeout(function () {
        if (window.SiteNotify) window.SiteNotify({ icon: "sound", tone: "info", html: "Sound on<small>tap 🔊 to mute</small>", dur: 2800 }, { queue: true });
      }, 450);
    }
  }

  function sync() {
    if (!btn) return;
    btn.classList.toggle("is-muted", !enabled);
    btn.setAttribute("aria-pressed", String(enabled));
    btn.setAttribute("aria-label", enabled ? "Mute sounds" : "Turn sounds on");
    btn.title = enabled ? "Sound on" : "Sound off";
  }
  function set(on) {
    enabled = !!on;
    try { sessionStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
    sync();
    if (enabled) { told = true; try { sessionStorage.setItem("soundTold", "1"); } catch (e) {} play("toggle"); }
  }

  if (btn) {
    btn.hidden = false;
    sync();
    btn.addEventListener("click", function () {
      set(!enabled);
      if (window.SiteNotify) window.SiteNotify({ icon: "sound", tone: "info", text: enabled ? "Sound on" : "Sound off", dur: 1500 });
    });
  }

  // Buttons and links tick. Controls with their own sound are skipped here.
  var OWN = "#soundToggle, #themeToggle, #surpriseBtn, #micBtn, [data-cmdk], [data-sound-own]";
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a[href], button, [role='button'], [role='option'], summary, label");
    if (!el || el.closest(OWN) || el.disabled) return;
    play("tick");
  }, true);
  var theme = document.getElementById("themeToggle");
  if (theme) theme.addEventListener("click", function () { play("whoosh"); });

  window.SiteSound = { play: play, on: function () { return enabled; }, set: set };
})();
