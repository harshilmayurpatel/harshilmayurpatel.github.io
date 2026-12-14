/* =========================================================
   "Shipping lately": live GitHub activity on the home page.
   The 4 most recently pushed repos, each with its latest commit,
   straight from the public GitHub API (no key). Results are cached
   for 30 minutes per visitor, and fetched only when the strip is
   about to scroll into view. If GitHub is unreachable, the strip
   simply stays hidden.
   ========================================================= */
(function () {
  "use strict";

  var box = document.getElementById("ghLive");
  if (!box || !window.fetch) return;
  var listEl = document.getElementById("ghList");
  var USER = "harshilmayurpatel";
  var API = "https://api.github.com";
  var CACHE_KEY = "ghLive.v1", TTL = 30 * 60 * 1000, SHOW = 4;
  var SKIP = { harshilmayurpatel: 1 }; // the profile README repo
  var NAMES = {
    "harshilmayurpatel.github.io": "Portfolio site",
    "ask-my-ai": "Ask my AI",
    "readmission-risk-analyzer": "Readmission Risk Analyzer",
    "nba-stats-scraper": "NBA Stats Scraper",
    "Sokoban-AI-Solver": "Sokoban AI Solver",
    "Electric-Vehicle-Data-Analysis": "EV Market Analysis"
  };
  var LANG = { Python: "#3572A5", JavaScript: "#E5C33A", HTML: "#E34C26", CSS: "#563D7C", "Jupyter Notebook": "#DA5B0B", TypeScript: "#3178C6" };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function nice(name) {
    return NAMES[name] || name.replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function firstLine(msg) {
    var l = String(msg || "").split("\n")[0].replace(/\s*[—–]\s*/g, ", ").trim();
    return l.length > 92 ? l.slice(0, 89).replace(/\s+\S*$/, "") + "…" : l;
  }
  var rtf = window.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat("en", { numeric: "auto" }) : null;
  function ago(iso) {
    var s = (Date.parse(iso) - Date.now()) / 1000, a = Math.abs(s);
    var units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (var i = 0; i < units.length; i++) {
      if (a >= units[i][1]) {
        var n = Math.round(s / units[i][1]);
        return rtf ? rtf.format(n, units[i][0]) : Math.abs(n) + " " + units[i][0] + (Math.abs(n) > 1 ? "s" : "") + " ago";
      }
    }
    return "just now";
  }

  function getJSON(url) {
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } }).then(function (r) {
      if (!r.ok) throw new Error("GitHub " + r.status);
      return r.json();
    });
  }

  function load() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (c && Date.now() - c.t < TTL && c.items && c.items.length) return Promise.resolve(c.items);
    } catch (e) {}
    return getJSON(API + "/users/" + USER + "/repos?sort=pushed&per_page=10&type=owner").then(function (repos) {
      var picked = repos.filter(function (r) { return !r.fork && !r.archived && !SKIP[r.name]; }).slice(0, SHOW);
      return Promise.all(picked.map(function (r) {
        return getJSON(API + "/repos/" + USER + "/" + r.name + "/commits?per_page=1").then(function (cs) {
          var c = cs && cs[0];
          return {
            repo: r.name, url: r.html_url, lang: r.language || "",
            msg: c ? firstLine(c.commit.message) : (r.description || ""),
            when: c ? c.commit.author.date : r.pushed_at,
            link: c ? c.html_url : r.html_url
          };
        }, function () {
          return { repo: r.name, url: r.html_url, lang: r.language || "", msg: r.description || "", when: r.pushed_at, link: r.html_url };
        });
      }));
    }).then(function (items) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), items: items })); } catch (e) {}
      return items;
    });
  }

  function render(items) {
    if (!items || !items.length) return;
    listEl.innerHTML = items.map(function (it, i) {
      var color = LANG[it.lang] || "var(--muted-2)";
      return '<li class="gh-item" style="--i:' + i + '">' +
        '<a class="gh-repo" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(nice(it.repo)) + "</a>" +
        '<a class="gh-msg" href="' + esc(it.link) + '" target="_blank" rel="noopener">' + esc(it.msg) + "</a>" +
        '<span class="gh-meta">' + (it.lang ? '<span class="gh-lang"><i style="background:' + color + '"></i>' + esc(it.lang) + "</span>" : "") +
        '<time datetime="' + esc(it.when) + '">' + esc(ago(it.when)) + "</time></span></li>";
    }).join("");
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add("in"); });
  }

  function start() { load().then(render, function () { /* stay hidden */ }); }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
    }, { rootMargin: "600px 0px" });
    io.observe(box.parentNode); // the box itself is hidden until filled
  } else {
    start();
  }
})();
