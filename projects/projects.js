/* =========================================================
   /projects/: filterable grid + case-study panel
   Data comes from data.js (window.PROJECTS).
   Deep links: /projects/#<slug> opens that case study.
   ========================================================= */
(function () {
  "use strict";

  var DATA = window.PROJECTS || [];
  var CATS = window.PROJECT_CATEGORIES || [["all", "All"]];
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var grid = document.getElementById("pjGrid");
  var filtersEl = document.getElementById("pjFilters");
  var search = document.getElementById("pjSearch");
  var countEl = document.getElementById("pjCount");
  var emptyEl = document.getElementById("pjEmpty");
  var panel = document.getElementById("pjPanel");
  var panelBody = document.getElementById("pjPanelBody");
  var scrim = document.getElementById("pjScrim");
  if (!grid) return;

  var state = { cat: "all", q: "" };
  var BADGE = { featured: "★ Featured", live: "▶ Live demo", new: "New", wip: "◔ In progress" };
  var CAT_LABEL = {};
  CATS.forEach(function (c) { CAT_LABEL[c[0]] = c[1]; });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isExternal(url) { return /^https?:/.test(url); }
  function linkAttrs(url) { return isExternal(url) ? ' target="_blank" rel="noopener"' : ""; }

  /* ---------- Animated previews (SVG, theme-aware via CSS) ---------- */
  var PREVIEW = {
    chat:
      '<svg viewBox="0 0 120 56" class="pv pv-chat" aria-hidden="true">' +
        '<rect class="pv-b pv-b1" x="6" y="6" width="62" height="14" rx="7"/>' +
        '<rect class="pv-b pv-b2 pv-me" x="52" y="24" width="62" height="12" rx="6"/>' +
        '<rect class="pv-b pv-b3" x="6" y="40" width="44" height="12" rx="6"/>' +
        '<g class="pv-typing"><circle cx="16" cy="46" r="2"/><circle cx="23" cy="46" r="2"/><circle cx="30" cy="46" r="2"/></g>' +
      "</svg>",
    clinic:
      // Readmission: risk phrases light up in a clinical note, then the
      // risk gauge's needle swings into the red
      '<svg viewBox="0 0 120 56" class="pv pv-clinic" aria-hidden="true">' +
        '<rect class="pv-note" x="3" y="4" width="60" height="48" rx="4"/>' +
        '<rect class="pv-hl pv-hl-a" x="23" y="16.4" width="22" height="5.2" rx="1.5" style="--i:0"/>' +
        '<rect class="pv-hl pv-hl-r" x="8" y="30.4" width="24" height="5.2" rx="1.5" style="--i:1"/>' +
        '<rect class="pv-hl pv-hl-r" x="28" y="44.4" width="18" height="5.2" rx="1.5" style="--i:2"/>' +
        [48, 40, 50, 36, 46, 30].map(function (w, i) {
          return '<rect class="pv-ln" x="9" y="' + (10.7 + i * 7) + '" width="' + w + '" height="2.6" rx="1.3"/>';
        }).join("") +
        '<path class="pv-link" d="M66 30 H72"/>' +
        '<path class="pv-g pv-g-lo" d="M75 42 A19 19 0 0 1 80.57 28.57"/>' +
        '<path class="pv-g pv-g-md" d="M80.57 28.57 A19 19 0 0 1 96.97 23.23"/>' +
        '<path class="pv-g pv-g-hi" d="M96.97 23.23 A19 19 0 0 1 113 42"/>' +
        '<line class="pv-needle" x1="94" y1="42" x2="94" y2="27"/>' +
        '<circle class="pv-hub" cx="94" cy="42" r="2.6"/>' +
      "</svg>",
    hoop:
      // NBA: a shot arcs through the air and drops through the net
      '<svg viewBox="0 0 120 56" class="pv pv-hoop" aria-hidden="true">' +
        '<line class="pv-axis" x1="2" y1="53" x2="118" y2="53"/>' +
        '<line class="pv-pole" x1="112" y1="53" x2="112" y2="12"/>' +
        '<rect class="pv-board" x="106" y="6" width="3.5" height="24" rx="1"/>' +
        '<path class="pv-net" d="M92 22 L95.5 33 L102.5 33 L106 22 M95 27.5 H103 M97 22 L98 33 M101 22 L100 33"/>' +
        '<line class="pv-rim" x1="91" y1="22" x2="106" y2="22"/>' +
        '<path class="pv-shot" pathLength="100" d="M12 44 Q50 -12 98.5 19"/>' +
        '<circle class="pv-hball" r="4.2" data-still="98.5,30"><animateMotion dur="2.6s" repeatCount="indefinite" keyPoints="0;0.903;1;1" keyTimes="0;0.55;0.75;1" calcMode="linear" path="M12 44 Q50 -12 98.5 19 L98.5 30"/></circle>' +
      "</svg>",
    ev:
      // EV market: a battery charges cell by cell beside the registrations
      // growth line (model years 2011 to 2023)
      '<svg viewBox="0 0 120 56" class="pv pv-ev" aria-hidden="true">' +
        '<rect class="pv-batt" x="5" y="13" width="56" height="30" rx="5"/>' +
        '<rect class="pv-tip" x="61" y="23" width="4" height="10" rx="1.5"/>' +
        [0, 1, 2, 3].map(function (i) {
          return '<rect class="pv-cell" x="' + (9.5 + i * 12.5) + '" y="17.5" width="10" height="21" rx="2" style="--i:' + i + '"/>';
        }).join("") +
        '<path class="pv-bolt" d="M37 15 L27 30 L33 30 L29 41 L41 25 L35 25 Z"/>' +
        '<line class="pv-axis" x1="72" y1="50" x2="118" y2="50"/>' +
        '<path class="pv-grow" pathLength="100" d="M73 47 L80 46 L87 43 L94 39 L101 31 L108 20 L115 9"/>' +
        '<circle class="pv-gdot" cx="115" cy="9" r="2.6"/>' +
      "</svg>",
    path:
      '<svg viewBox="0 0 120 56" class="pv pv-path" aria-hidden="true">' +
        '<g class="pv-dots">' +
          [0, 1, 2, 3].map(function (r) {
            return [0, 1, 2, 3, 4].map(function (c) { return '<circle cx="' + (10 + c * 25) + '" cy="' + (7 + r * 14) + '" r="1.6"/>'; }).join("");
          }).join("") +
        "</g>" +
        '<path class="pv-dead" pathLength="100" d="M35 49 L35 35 L35 21"/>' +
        '<path class="pv-route" pathLength="100" d="M10 49 L35 49 L60 49 L60 35 L85 35 L85 21 L85 7 L110 7"/>' +
        '<rect class="pv-goal" x="104" y="1" width="12" height="12" rx="2"/>' +
        '<circle class="pv-start" cx="10" cy="49" r="4"/>' +
      "</svg>",
    route:
      '<svg viewBox="0 0 120 56" class="pv pv-route-map" aria-hidden="true">' +
        '<path class="pv-road" d="M0 40 C20 40 24 18 46 18 S78 44 98 30 S114 10 120 12"/>' +
        '<path class="pv-trip" pathLength="100" d="M10 40 C24 39 28 18 46 18 S78 44 98 30"/>' +
        '<path class="pv-flow" d="M10 40 C24 39 28 18 46 18 S78 44 98 30"/>' +
        '<circle class="pv-from" cx="10" cy="40" r="3.5"/>' +
        '<g transform="translate(98 30)"><g class="pv-pin"><ellipse class="pv-pin-shadow" cx="0" cy="1" rx="3.2" ry="1.1"/><path d="M0 0c-4-5-6-7.5-6-10.5a6 6 0 0 1 12 0C6 -7.5 4 -5 0 0z"/><circle cx="0" cy="-10.5" r="2.2"/></g></g>' +
      "</svg>",
    vr:
      '<svg viewBox="0 0 120 56" class="pv pv-vr" aria-hidden="true">' +
        '<ellipse class="pv-orbit" cx="60" cy="30" rx="50" ry="14"/>' +
        '<rect class="pv-headset" x="38" y="18" width="44" height="22" rx="9"/>' +
        '<circle class="pv-lens" cx="51" cy="29" r="5"/><circle class="pv-lens" cx="69" cy="29" r="5"/>' +
        '<circle class="pv-ball" r="3.2" data-still="110,30"><animateMotion dur="3.6s" repeatCount="indefinite" path="M10 30 A50 14 0 1 0 110 30 A50 14 0 1 0 10 30"/></circle>' +
      "</svg>",
    dash:
      // A tiny report page: three KPI tiles, a risk donut and a bar chart
      '<svg viewBox="0 0 120 56" class="pv pv-dash" aria-hidden="true">' +
        [0, 1, 2].map(function (i) {
          return '<rect class="pv-kpi" x="' + (4 + i * 39) + '" y="2" width="35" height="12" rx="3" style="--i:' + i + '"/>';
        }).join("") +
        '<circle class="pv-ring" cx="22" cy="36" r="13"/>' +
        '<circle class="pv-arc" pathLength="100" cx="22" cy="36" r="13"/>' +
        '<line class="pv-axis" x1="46" y1="53" x2="116" y2="53"/>' +
        [10, 18, 14, 30, 22].map(function (h, i) {
          return '<rect class="pv-dbar' + (i === 3 ? " hi" : "") + '" x="' + (50 + i * 13.5) + '" y="' + (53 - h) + '" width="9" height="' + h + '" rx="2" style="--i:' + (i + 3) + '"/>';
        }).join("") +
      "</svg>",
    pipeline:
      '<svg viewBox="0 0 120 56" class="pv pv-pipe" aria-hidden="true">' +
        '<line class="pv-pipe-line" x1="12" y1="28" x2="108" y2="28"/>' +
        '<line class="pv-pipe-fill" pathLength="100" x1="12" y1="28" x2="108" y2="28"/>' +
        '<circle class="pv-packet" r="2.6" data-still="none"><animateMotion dur="2.6s" repeatCount="indefinite" path="M12 28 L108 28"/></circle>' +
        [12, 36, 60, 84, 108].map(function (x, i) { return '<circle class="pv-stage" cx="' + x + '" cy="28" r="6" style="--i:' + i + '"/>'; }).join("") +
      "</svg>"
  };

  // Restart every CSS animation inside a preview from 0 (intro, then loop).
  // A quick re-hover during a replay is ignored so it never stutters.
  function replayPreview(svg) {
    if (reduceMotion || !svg.getAnimations) return;
    var now = Date.now();
    if (svg._replayAt && now - svg._replayAt < 1600) return;
    svg._replayAt = now;
    svg.getAnimations({ subtree: true }).forEach(function (a) {
      try { a.currentTime = 0; } catch (err) {} // no play(): keeps CSS in control (pausing)
    });
  }
  window.replayPreview = replayPreview;

  // SVG <animateMotion> ignores the reduced-motion CSS, so drop it there
  function stillIfReduced(root) {
    if (!reduceMotion) return;
    Array.prototype.forEach.call(root.querySelectorAll("animateTransform, animate"), function (m) { m.remove(); });
    Array.prototype.forEach.call(root.querySelectorAll("animateMotion"), function (m) {
      var el = m.parentNode, still = el.getAttribute("data-still");
      m.remove();
      if (still === "none") el.remove();
      else if (still) { el.setAttribute("cx", still.split(",")[0]); el.setAttribute("cy", still.split(",")[1]); }
    });
  }

  /* ---------- Filters ---------- */
  function countFor(cat) {
    return DATA.filter(function (p) { return cat === "all" || p.category === cat; }).length;
  }
  CATS.forEach(function (c) {
    var n = countFor(c[0]);
    if (!n && c[0] !== "all") return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "filter-btn" + (c[0] === "all" ? " is-on" : "");
    b.setAttribute("data-cat", c[0]);
    b.setAttribute("aria-pressed", String(c[0] === "all"));
    b.innerHTML = esc(c[1]) + ' <span class="pj-n">' + n + "</span>";
    b.addEventListener("click", function () { setCat(c[0]); });
    filtersEl.appendChild(b);
  });

  function setCat(cat) {
    state.cat = cat;
    Array.prototype.forEach.call(filtersEl.children, function (b) {
      var on = b.getAttribute("data-cat") === cat;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    apply();
  }

  var searchTimer = null;
  search.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.q = search.value.trim().toLowerCase(); apply(); }, 120);
  });
  document.getElementById("pjClear").addEventListener("click", function () {
    search.value = ""; state.q = ""; setCat("all");
  });

  function matches(p) {
    if (state.cat !== "all" && p.category !== state.cat) return false;
    if (!state.q) return true;
    var hay = [p.title, p.tagline, CAT_LABEL[p.category] || ""].concat(p.tags).join(" ").toLowerCase();
    return state.q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  // Cards slide to their new places (View Transitions where supported)
  function apply() {
    var run = function () {
      var shown = 0;
      Array.prototype.forEach.call(grid.children, function (card) {
        var p = DATA[+card.getAttribute("data-i")];
        var ok = matches(p);
        card.hidden = !ok;
        if (ok) shown++;
      });
      countEl.textContent = shown === DATA.length ? "(" + DATA.length + ")" : "(" + shown + " of " + DATA.length + ")";
      emptyEl.hidden = shown > 0;
      if (!shown) document.getElementById("pjEmptyQ").textContent = state.q ? "“" + state.q + "”" : "this filter";
    };
    if (document.startViewTransition && !reduceMotion && !document.hidden) document.startViewTransition(run).ready.catch(function () {});
    else run();
  }

  /* ---------- Cards ---------- */
  function badges(p) {
    return (p.badges || []).map(function (b) {
      return '<span class="pj-badge pj-badge-' + b + '">' + esc(BADGE[b] || b) + "</span>";
    }).join("");
  }

  DATA.forEach(function (p, i) {
    var card = document.createElement("article");
    card.className = "project-card pj-card";
    card.setAttribute("data-i", i);
    card.style.viewTransitionName = "pj-" + p.slug;
    var links = "";
    if (p.links.demo) links += '<a class="project-link pj-demo" href="' + esc(p.links.demo) + '"' + linkAttrs(p.links.demo) + '><svg class="icon"><use href="#i-play"/></svg>' + (p.slug === "portfolio" ? "Home" : "Demo") + "</a>";
    if (p.links.code) links += '<a class="project-link" href="' + esc(p.links.code) + '" target="_blank" rel="noopener"><svg class="icon"><use href="#i-github"/></svg>Code</a>';
    card.innerHTML =
      '<button type="button" class="pj-preview" aria-label="Open case study: ' + esc(p.title) + '">' + (PREVIEW[p.preview] || "") + '<span class="pj-badges">' + badges(p) + "</span></button>" +
      '<p class="project-tag">' + esc(CAT_LABEL[p.category] || "") + "</p>" +
      '<h2 class="project-title"><a href="#' + esc(p.slug) + '" class="pj-open">' + esc(p.title) + "</a></h2>" +
      '<p class="project-desc">' + esc(p.tagline) + "</p>" +
      '<div class="chip-row">' + p.tags.slice(0, 4).map(function (t) { return '<span class="chip chip-sm">' + esc(t) + "</span>"; }).join("") +
        (p.tags.length > 4 ? '<span class="chip chip-sm pj-more">+' + (p.tags.length - 4) + "</span>" : "") + "</div>" +
      '<div class="project-footer pj-footer">' +
        '<a class="project-link pj-details" href="#' + esc(p.slug) + '">Case study <span aria-hidden="true">→</span></a>' + links +
      "</div>";
    card.querySelector(".pj-preview").addEventListener("click", function () { go(p.slug); });
    stillIfReduced(card);
    grid.appendChild(card);
  });
  apply();

  // Previews: the intro plays once when the card scrolls into view (the
  // shared reveal in app.js adds .in, same as the home page), then one
  // small element loops. Hovering or focusing a card replays its intro.
  Array.prototype.forEach.call(grid.children, function (c) {
    var svg = c.querySelector(".pv");
    if (!svg) return;
    function replay() { if (c.classList.contains("in")) replayPreview(svg); }
    c.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") replay(); });
    c.addEventListener("focusin", replay);
  });
  // No IntersectionObserver (very old browsers): show everything now
  if (!("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(grid.children, function (c) { c.classList.add("in"); });
  }

  /* ---------- Case-study panel ---------- */
  var lastFocus = null, openSlug = null;
  var WALK = window.WALKTHROUGHS || {};
  var wk = { io: null, timer: null, idx: -1 };

  // "How it works": animated steps first, then the case study
  function walkthrough(p) {
    var w = WALK[p.slug];
    if (!w || !w.steps || !w.steps.length) return "";
    var n = w.steps.length;
    return '<section class="wk" aria-label="How it works">' +
      '<div class="wk-head"><h3>How it works</h3>' +
        '<button type="button" class="wk-play" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z"/></svg><span>Play walkthrough</span></button></div>' +
      (w.intro ? '<p class="wk-sub">' + esc(w.intro) + "</p>" : "") +
      '<div class="wk-dots" role="group" aria-label="Jump to a step">' + w.steps.map(function (s, i) {
        return '<button type="button" data-step="' + i + '" aria-label="Step ' + (i + 1) + ": " + esc(s.title) + '"></button>';
      }).join("") + "</div>" +
      '<ol class="wk-steps">' + w.steps.map(function (s, i) {
        return '<li class="wk-step" data-step="' + i + '"><div class="wk-scene">' + s.svg + "</div>" +
          '<div class="wk-copy"><div class="wk-meta"><span class="wk-num">' + (i < 9 ? "0" : "") + (i + 1) + "</span><span>of " + n + "</span></div>" +
          "<h4>" + esc(s.title) + "</h4><p>" + esc(s.text) + "</p></div></li>" +
          (i < n - 1 ? '<li class="wk-hand" aria-hidden="true"><i></i><span>' + esc(s.pass || "Next") + "</span></li>" : "");
      }).join("") + "</ol></section>" +
      '<p class="pj-divider">Case study</p>';
  }

  function stopTour() {
    clearTimeout(wk.timer); wk.timer = null; wk.idx = -1;
    var b = panelBody.querySelector(".wk-play");
    if (b) { b.setAttribute("aria-pressed", "false"); b.querySelector("span").textContent = "Play walkthrough"; }
    Array.prototype.forEach.call(panelBody.querySelectorAll(".wk-step.on"), function (s) { s.classList.remove("on"); });
  }
  function showStep(i, smooth) {
    var steps = panelBody.querySelectorAll(".wk-step");
    var el = steps[i];
    if (!el) return;
    Array.prototype.forEach.call(steps, function (s) { s.classList.toggle("on", s === el); });
    el.classList.add("in");
    replayPreview(el.querySelector(".wk-scene svg"));
    el.scrollIntoView({ behavior: smooth && !reduceMotion ? "smooth" : "auto", block: "center" });
  }
  function tourNext() {
    var steps = panelBody.querySelectorAll(".wk-step");
    wk.idx++;
    if (wk.idx >= steps.length) { stopTour(); return; }
    showStep(wk.idx, true);
    wk.timer = setTimeout(tourNext, 4200);
  }
  function setupWalkthrough() {
    if (wk.io) { wk.io.disconnect(); wk.io = null; }
    stopTour();
    var steps = panelBody.querySelectorAll(".wk-step");
    if (!steps.length) return;
    var dots = panelBody.querySelectorAll(".wk-dots button");
    // Intro plays when a step scrolls into view; loops pause off-screen
    if ("IntersectionObserver" in window) {
      wk.io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var i = +e.target.getAttribute("data-step");
          e.target.classList.toggle("is-offscreen", !e.isIntersecting);
          if (e.isIntersecting) e.target.classList.add("in");
          if (dots[i]) dots[i].classList.toggle("on", e.isIntersecting && e.intersectionRatio > 0.45);
        });
      }, { root: panelBody, threshold: [0, 0.45] });
      Array.prototype.forEach.call(steps, function (s) { wk.io.observe(s); });
    } else {
      Array.prototype.forEach.call(steps, function (s) { s.classList.add("in"); });
    }
    Array.prototype.forEach.call(dots, function (b) {
      b.addEventListener("click", function () { stopTour(); showStep(+b.getAttribute("data-step"), true); });
    });
    var play = panelBody.querySelector(".wk-play");
    play.addEventListener("click", function () {
      if (wk.timer) { stopTour(); return; }
      play.setAttribute("aria-pressed", "true"); play.querySelector("span").textContent = "Stop";
      wk.idx = -1; tourNext();
    });
  }
  // A manual scroll or key press ends the auto tour
  ["wheel", "touchstart", "keydown"].forEach(function (ev) {
    panelBody.addEventListener(ev, function (e) {
      if (wk.timer && !(e.target.closest && e.target.closest(".wk-play"))) stopTour();
    }, { passive: true });
  });

  function list(items) {
    return "<ul>" + items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
  }

  function render(p) {
    var i = DATA.indexOf(p);
    var prev = DATA[(i - 1 + DATA.length) % DATA.length], next = DATA[(i + 1) % DATA.length];
    var cs = p.caseStudy || {};
    var actions = "";
    if (p.links.demo) actions += '<a class="btn btn-solid" href="' + esc(p.links.demo) + '"' + linkAttrs(p.links.demo) + '><svg class="icon"><use href="#i-play"/></svg>' + (p.slug === "portfolio" ? "Back to home" : "Live demo") + "</a>";
    if (p.links.code) actions += '<a class="btn btn-outline" href="' + esc(p.links.code) + '" target="_blank" rel="noopener"><svg class="icon"><use href="#i-github"/></svg>View code</a>';
    if ("speechSynthesis" in window) actions += '<button type="button" class="btn btn-outline listen-btn-panel" data-listen="panel" aria-pressed="false"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z M15.2 9.4a3.6 3.6 0 0 1 0 5.2M17.6 7.2a6.8 6.8 0 0 1 0 9.6"/></svg>Listen</button>';

    var shots = (p.shots || []).length
      ? '<div class="pj-shots">' + p.shots.map(function (s) {
          return '<figure><img src="' + esc(s.src) + '" alt="' + esc(s.alt || p.title) + '"' +
            (s.w && s.h ? ' width="' + s.w + '" height="' + s.h + '"' : "") + ' loading="lazy" decoding="async" />' +
            (s.caption ? "<figcaption>" + esc(s.caption) + "</figcaption>" : "") + "</figure>";
        }).join("") + "</div>"
      : '<div class="pj-hero-visual">' + (PREVIEW[p.preview] || "") + "</div>";
    var walk = walkthrough(p);
    if (walk && !(p.shots || []).length) shots = "";

    panelBody.innerHTML =
      '<p class="project-tag">' + esc(CAT_LABEL[p.category] || "") + '</p>' +
      '<h2 class="pj-panel-title" id="pjPanelTitle">' + esc(p.title) + "</h2>" +
      '<p class="pj-panel-lede">' + esc(p.tagline) + "</p>" +
      (p.badges && p.badges.length ? '<div class="pj-badges pj-badges-inline">' + badges(p) + "</div>" : "") +
      (actions ? '<div class="pj-actions">' + actions + "</div>" : "") +
      walk +
      shots +
      ((p.stats || []).length ? '<ul class="pj-stats">' + p.stats.map(function (s) { return "<li><strong>" + esc(s[0]) + "</strong>" + esc(s[1]) + "</li>"; }).join("") + "</ul>" : "") +
      (cs.problem ? "<section><h3>The problem</h3><p>" + esc(cs.problem) + "</p></section>" : "") +
      (cs.built ? "<section><h3>What I built</h3><p>" + esc(cs.built) + "</p></section>" : "") +
      (cs.how && cs.how.length ? "<section><h3>" + (walk ? "Under the hood" : "How it works") + "</h3>" + list(cs.how) + "</section>" : "") +
      (cs.results && cs.results.length ? "<section><h3>Results</h3>" + list(cs.results) + "</section>" : "") +
      (cs.role ? "<section><h3>My role</h3><p>" + esc(cs.role) + "</p></section>" : "") +
      '<section><h3>Stack</h3><div class="chip-row">' + p.tags.map(function (t) { return '<span class="chip chip-sm">' + esc(t) + "</span>"; }).join("") + "</div></section>" +
      '<nav class="pj-nav" aria-label="More projects">' +
        '<a href="#' + esc(prev.slug) + '" class="pj-nav-prev"><span>← Previous</span>' + esc(prev.title) + "</a>" +
        '<a href="#' + esc(next.slug) + '" class="pj-nav-next"><span>Next →</span>' + esc(next.title) + "</a>" +
      "</nav>";
    panel.scrollTop = 0;
    panelBody.scrollTop = 0;
    stillIfReduced(panelBody);
    setupWalkthrough();
    requestAnimationFrame(function () { panelBody.classList.add("in"); });
  }

  function openPanel(p) {
    if (!openSlug) lastFocus = document.activeElement;
    openSlug = p.slug;
    panelBody.classList.remove("in");
    render(p);
    document.title = p.title + " · Harshil Patel";
    if (panel.hidden) {
      panel.hidden = false; scrim.hidden = false;
      void panel.offsetWidth;
      document.body.classList.add("pj-locked");
      panel.classList.add("open"); scrim.classList.add("open");
    }
    document.getElementById("pjClose").focus({ preventScroll: true });
  }

  function closePanel() {
    if (!openSlug) return;
    stopTour();
    openSlug = null;
    document.title = "All projects · Harshil Patel";
    panel.classList.remove("open"); scrim.classList.remove("open");
    document.body.classList.remove("pj-locked");
    setTimeout(function () { if (!openSlug) { panel.hidden = true; scrim.hidden = true; } }, reduceMotion ? 0 : 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // The URL hash is the source of truth: #slug opens it, no hash closes
  function route() {
    var slug = decodeURIComponent(location.hash.slice(1));
    var p = DATA.filter(function (x) { return x.slug === slug; })[0];
    if (p) openPanel(p); else closePanel();
  }
  function go(slug) {
    if (location.hash === "#" + slug) route();
    else location.hash = slug;
  }
  function closeViaHistory() {
    // Remove the hash without leaving a "#" or an extra history entry
    history.pushState(null, "", location.pathname + location.search);
    closePanel();
  }

  window.addEventListener("hashchange", route);
  document.getElementById("pjClose").addEventListener("click", closeViaHistory);
  scrim.addEventListener("click", closeViaHistory);
  document.addEventListener("keydown", function (e) {
    if (!openSlug) {
      // "/" jumps to search (unless typing)
      var tag = (e.target.tagName || "").toLowerCase();
      if (e.key === "/" && tag !== "input" && tag !== "textarea") { e.preventDefault(); search.focus(); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); closeViaHistory(); }
    // Keep Tab inside the panel while it's open
    if (e.key === "Tab") {
      var f = panel.querySelectorAll("a[href], button:not([disabled])");
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  route();

  // Used by voice commands ("show the Sokoban project")
  window.ProjectsPage = { open: go, close: closeViaHistory, filter: setCat };
})();
