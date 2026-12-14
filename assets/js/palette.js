/* =========================================================
   Command palette (Ctrl+K / Cmd+K, or the search button)
   Jump to any section, project or paper, run site actions,
   or hand the typed question to Ask my AI.
   Works on the home page and on /projects/.
   ========================================================= */
(function () {
  "use strict";

  var body = document.body;
  var onProjects = body.classList.contains("page-projects");
  var HOME = body.getAttribute("data-home") || "./";
  var PROJ = body.getAttribute("data-projects") || "projects/";
  var EMAIL = "harshilpatel.co@gmail.com";
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function click(id) { var el = document.getElementById(id); if (el) el.click(); }
  function goSection(id) {
    var el = !onProjects && document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else location.href = HOME + "#" + id;
  }

  /* ---------- What can be found ---------- */
  var ICON = {
    section: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    project: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
    paper: '<path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6"/>',
    action: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    link: '<path d="M7 17L17 7M9 7h8v8"/>',
    ai: '<path d="M4.5 6.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3V13a3 3 0 0 1-3 3H11l-4.2 3.4c-.5.4-1.3 0-1.3-.6V16a3 3 0 0 1-1-2.2z M12 6.6l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z"/>'
  };
  var KIND = { section: "Section", project: "Project", paper: "Paper", action: "Action", link: "Link", ai: "Ask my AI" };

  var items = [];
  function add(kind, title, sub, keys, run) { items.push({ kind: kind, title: title, sub: sub || "", keys: (keys || "").toLowerCase(), run: run }); }

  [["top", "Home", "Top of the page", "start intro hero"],
   ["ingest", "About & education", "Stage 01 · Ingest", "about me education degree masters pace university bachelor coursework"],
   ["process", "Experience", "Stage 02 · Process", "experience work internship job rinfoline volunteer"],
   ["build", "Projects", "Stage 03 · Build", "work portfolio projects built"],
   ["research", "Research", "Published paper", "research paper publication iceri"],
   ["stack", "Skills", "Stage 04 · Stack", "skills tools stack tech python sql certifications"],
   ["deploy", "Contact", "Stage 05 · Deploy", "contact hire email phone reach"]
  ].forEach(function (s) { add("section", s[1], s[2], s[3] + " " + s[0], function () { goSection(s[0]); }); });

  (window.PROJECTS || []).forEach(function (p) {
    add("project", p.title, p.tagline, (p.tags || []).join(" ") + " " + p.slug + " " + p.category, function () {
      if (onProjects && window.ProjectsPage) window.ProjectsPage.open(p.slug);
      else location.href = PROJ + "#" + p.slug;
    });
  });

  add("paper", "Building Data Pipelines Using Python", "ICERI2025 paper · preview", "paper research iceri web scraping beautifulsoup pdf publication", function () {
    var link = !onProjects && document.querySelector("[data-paper-preview]");
    if (link) link.click(); else location.href = HOME + "#research";
  });

  add("action", "Switch light / dark mode", "Theme", "theme dark light mode night", function () { click("themeToggle"); });
  add("action", "Download resume", "PDF", "resume cv download pdf", function () {
    var a = document.createElement("a");
    a.href = HOME + "assets/resume/Harshil_Patel_Resume.pdf"; a.download = "Harshil_Patel_Resume.pdf";
    document.body.appendChild(a); a.click(); a.remove();
  });
  add("action", "Copy email address", EMAIL, "copy email address contact", function () {
    if (navigator.clipboard) navigator.clipboard.writeText(EMAIL).then(function () { toast("Email copied"); }, function () { location.href = "mailto:" + EMAIL; });
    else location.href = "mailto:" + EMAIL;
  });
  add("action", "Email me", EMAIL, "email mail contact message", function () { location.href = "mailto:" + EMAIL; });
  if ("speechSynthesis" in window) add("action", onProjects ? "Listen to this project" : "Listen: read About aloud", "The site reads it to you", "listen read aloud speak audio voice tts", function () {
    if (!window.SiteListen) return;
    if (onProjects) { if (document.querySelector(".pj-panel.open")) window.SiteListen.read("panel"); }
    else { goSection("ingest"); setTimeout(function () { window.SiteListen.read("about"); }, 700); }
  });
  add("action", "Sound on / off", "UI sounds", "sound mute unmute audio volume quiet", function () { if (window.SiteSound) window.SiteSound.set(!window.SiteSound.on()); });
  add("action", "Voice commands", "Talk to the site", "voice mic microphone speak talk", function () { click("micBtn"); });
  add("action", "Surprise me", "A little celebration", "surprise fun confetti weather celebrate", function () { click("surpriseBtn"); });
  if (!onProjects) add("action", "All projects page", "Case studies for every project", "all projects catalog case studies", function () { location.href = PROJ; });
  add("link", "GitHub", "github.com/harshilmayurpatel", "github code repositories repos source", function () { window.open("https://github.com/harshilmayurpatel", "_blank", "noopener"); });
  add("link", "LinkedIn", "linkedin.com/in/harshilmayurpatel", "linkedin profile network connect", function () { window.open("https://www.linkedin.com/in/harshilmayurpatel", "_blank", "noopener"); });
  add("ai", "Open Ask my AI", "Chat about my background", "ask ai chat assistant question bot", function () { if (window.AskAI && window.AskAI.available) window.AskAI.open(); });

  /* ---------- Dialog ---------- */
  var dlg = document.createElement("dialog");
  dlg.className = "cmdk";
  dlg.setAttribute("aria-label", "Search the site");
  dlg.innerHTML =
    '<div class="cmdk-head">' +
      '<svg class="cmdk-glass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>' +
      '<input class="cmdk-input" type="text" role="combobox" aria-expanded="true" aria-controls="cmdkList" aria-autocomplete="list" ' +
        'placeholder="Search sections, projects, actions… or ask a question" autocomplete="off" spellcheck="false" enterkeyhint="go" />' +
      '<kbd class="cmdk-esc">Esc</kbd>' +
    "</div>" +
    '<ul class="cmdk-list" id="cmdkList" role="listbox" aria-label="Results"></ul>' +
    '<div class="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span class="cmdk-toast" aria-live="polite"></span></div>';
  document.body.appendChild(dlg);
  var input = dlg.querySelector(".cmdk-input");
  var list = dlg.querySelector(".cmdk-list");
  var toastEl = dlg.querySelector(".cmdk-toast");
  var shown = [], active = 0, lastFocus = null;

  function toast(msg) {
    toastEl.textContent = msg;
    setTimeout(function () { toastEl.textContent = ""; }, 1800);
  }

  function score(it, words) {
    var t = it.title.toLowerCase(), hay = t + " " + it.sub.toLowerCase() + " " + it.keys;
    var s = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (hay.indexOf(w) < 0) return -1;
      if (t.indexOf(w) === 0) s += 6;
      else if (new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(t)) s += 4;
      else if (t.indexOf(w) >= 0) s += 2;
      else s += 1;
    }
    return s;
  }

  function render() {
    var q = input.value.trim().toLowerCase();
    var words = q ? q.split(/\s+/) : [];
    if (!words.length) shown = items.slice();
    else {
      shown = items.map(function (it, i) { return { it: it, s: score(it, words), i: i }; })
        .filter(function (x) { return x.s >= 0; })
        .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
        .map(function (x) { return x.it; });
    }
    // Anything typed can also go straight to Ask my AI
    if (q && window.AskAI && window.AskAI.available) {
      var question = input.value.trim();
      shown.push({ kind: "ai", title: "Ask my AI: “" + question + "”", sub: "Get an answer about my work", run: function () { window.AskAI.open(question, { send: true }); } });
    }
    active = 0;
    var lastKind = null, html = "";
    shown.forEach(function (it, i) {
      var group = !q && it.kind !== lastKind ? '<li class="cmdk-group" role="presentation">' + esc(KIND[it.kind]) + (it.kind === "section" ? "s" : it.kind === "project" ? "s" : it.kind === "action" ? "s" : it.kind === "link" ? "s" : "") + "</li>" : "";
      lastKind = it.kind;
      html += group + '<li class="cmdk-item" role="option" id="cmdk-' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '">' +
        '<svg class="cmdk-ic cmdk-ic-' + it.kind + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[it.kind] + "</svg>" +
        '<span class="cmdk-text"><span class="cmdk-title">' + esc(it.title) + "</span>" + (it.sub ? '<span class="cmdk-sub">' + esc(it.sub) + "</span>" : "") + "</span>" +
        (q ? '<span class="cmdk-kind">' + esc(KIND[it.kind]) + "</span>" : "") + "</li>";
    });
    if (!shown.length) html = '<li class="cmdk-empty" role="presentation">No matches. Try “dashboard”, “resume” or “dark”.</li>';
    list.innerHTML = html;
    setActive(0);
  }

  function setActive(i) {
    var opts = list.querySelectorAll(".cmdk-item");
    if (!opts.length) { input.removeAttribute("aria-activedescendant"); return; }
    active = (i + opts.length) % opts.length;
    Array.prototype.forEach.call(opts, function (o, k) { o.setAttribute("aria-selected", String(k === active)); });
    input.setAttribute("aria-activedescendant", opts[active].id);
    opts[active].scrollIntoView({ block: "nearest" });
  }

  function choose(i) {
    var it = shown[i];
    if (!it) return;
    close(true);
    setTimeout(function () { it.run(); }, 60); // let the dialog close first
  }

  function open() {
    if (dlg.open) return;
    lastFocus = document.activeElement;
    input.value = "";
    render();
    dlg.showModal();
    input.focus();
    if (window.SiteSound) window.SiteSound.play("pop");
  }
  function close(keepFocusAway) {
    if (!dlg.open) return;
    dlg.close();
    if (!keepFocusAway && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(active); }
    else if (e.key === "Home" && e.ctrlKey) { e.preventDefault(); setActive(0); }
  });
  list.addEventListener("mousemove", function (e) {
    var li = e.target.closest && e.target.closest(".cmdk-item");
    if (li && +li.getAttribute("data-i") !== active) setActive(+li.getAttribute("data-i"));
  });
  list.addEventListener("click", function (e) {
    var li = e.target.closest && e.target.closest(".cmdk-item");
    if (li) choose(+li.getAttribute("data-i"));
  });
  // Click on the dimmed backdrop closes it
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  // Keys typed in the palette stay in the palette, so the page underneath
  // (e.g. an open case-study panel listening for Escape/Tab) isn't affected
  dlg.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); close(); }
    if (e.key === "Tab") { e.preventDefault(); input.focus(); }
    e.stopPropagation();
  });

  // Ctrl+K / Cmd+K anywhere
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (dlg.open) close(); else open();
    }
  });

  // Header search button(s)
  Array.prototype.forEach.call(document.querySelectorAll("[data-cmdk]"), function (b) {
    var k = b.querySelector(".cmdk-key");
    if (k) k.textContent = isMac ? "⌘K" : "Ctrl K";
    b.setAttribute("aria-keyshortcuts", isMac ? "Meta+K" : "Control+K");
    b.addEventListener("click", open);
  });

  window.CommandPalette = { open: open, close: close };
})();
