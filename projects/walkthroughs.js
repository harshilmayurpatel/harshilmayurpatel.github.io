/* =========================================================
   "How it works" walkthroughs for each project's case study.
   window.WALKTHROUGHS[slug] = { intro, steps: [{ title, text, pass, svg }] }
   - svg: an animated scene (viewBox 0 0 320 140). Paint and animation
     classes (w-*) live in projects.css:
       intro (once): w-pop, w-fade, w-grow, w-growx, w-draw (+pathLength=100), w-slide
       idle (loops): w-blink, w-pulse, w-float, w-march, w-spin, w-wave, w-shift, w-bars, w-swing, w-dark
       --d = intro delay, --l = loop delay
   - pass: what moves on to the next step (shown on the connector).
   Facts here must match the case study in data.js.
   ========================================================= */
(function () {
  "use strict";

  function svg(label, body) {
    return '<svg viewBox="0 0 320 140" role="img" aria-label="' + label + '">' + body + "</svg>";
  }
  // Small helpers to keep scenes readable
  function txt(x, y, s, cls, anchor, extra) {
    return '<text x="' + x + '" y="' + y + '"' + (cls ? ' class="' + cls + '"' : "") +
      (anchor ? ' text-anchor="' + anchor + '"' : "") + (extra || "") + ">" + s + "</text>";
  }
  function d(s) { return ' style="--d:' + s + 's"'; }
  function dl(s, l) { return ' style="--d:' + s + "s;--l:" + l + 's"'; }
  function lines(x, y, widths, gap, cls) {
    return widths.map(function (w, i) {
      return '<rect class="' + (cls || "w-ln") + '" x="' + x + '" y="' + (y + i * gap) + '" width="' + w + '" height="3" rx="1.5"/>';
    }).join("");
  }
  // A dot that travels a path forever (hidden until --d), frozen for reduced motion
  function packet(path, dur, delay, cls, r, still) {
    return '<circle class="' + (cls || "w-ac") + ' w-fade" r="' + (r || 3.5) + '"' + d(delay) +
      ' data-still="' + (still || "none") + '"><animateMotion dur="' + dur + 's" repeatCount="indefinite" path="' + path + '"/></circle>';
  }
  function gauge(cx, cy, r, toDeg, delay) {
    // three colored arcs + a needle that swings to toDeg (−90 = left, 90 = right)
    var a = function (deg) { var t = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    var p = function (d0, d1, cls) {
      var s = a(d0), e = a(d1);
      return '<path class="' + cls + '" d="M' + s[0].toFixed(1) + " " + s[1].toFixed(1) + " A" + r + " " + r + " 0 0 1 " + e[0].toFixed(1) + " " + e[1].toFixed(1) + '" fill="none" stroke-width="9"/>';
    };
    return '<g style="stroke-linecap:round">' +
      p(-90, -30, "w-g1") + p(-30, 30, "w-g2") + p(30, 90, "w-g3") + "</g>" +
      '<line class="w-swing w-needle" x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - r + 8) + '" style="transform-box:view-box;transform-origin:' + cx + "px " + cy + "px;--from:-80deg;--to:" + toDeg + "deg;--d:" + delay + 's"/>' +
      '<circle class="w-ink" cx="' + cx + '" cy="' + cy + '" r="4"/>';
  }

  var W = {};

  /* ======================= Ask my AI ======================= */
  W["ask-my-ai"] = {
    intro: "From my notes to a streamed answer in five parts.",
    steps: [
      {
        title: "My notes become a searchable index",
        text: "My resume and project notes are written as Markdown, cut into one chunk per section, and turned into vectors locally with FastEmbed. FAISS stores them so they can be searched by meaning.",
        pass: "Indexed chunks are ready",
        svg: svg("Three Markdown files flow into FastEmbed and become dots in a FAISS index",
          ["resume.md", "projects.md", "skills.md"].map(function (n, i) {
            return '<g class="w-pop"' + d(0.1 + i * 0.15) + '><rect class="w-sf" x="10" y="' + (14 + i * 40) + '" width="78" height="32" rx="6"/>' +
              txt(18, 27 + i * 40, n, "w-ti") + lines(18, 32 + i * 40, [52, 40], 6) + "</g>";
          }).join("") +
          '<path class="w-dash w-march" d="M90 70 H124"/>' +
          '<g class="w-pop"' + d(0.6) + '><rect class="w-at" x="126" y="48" width="70" height="44" rx="10"/>' + txt(161, 67, "FastEmbed", "w-tb", "middle") + txt(161, 81, "text → vector", "", "middle") + "</g>" +
          '<path class="w-dash w-march" d="M198 70 H226"/>' +
          '<rect class="w-sf w-pop" x="228" y="16" width="84" height="108" rx="10"' + d(0.8) + "/>" +
          txt(270, 32, "FAISS index", "w-ti", "middle") +
          [0, 1, 2, 3, 4].map(function (r) {
            return [0, 1, 2, 3].map(function (c) {
              var hot = (r * 4 + c) % 5 === 1;
              return '<circle class="' + (hot ? "w-ac w-blink" : "w-al") + ' w-pop" cx="' + (246 + c * 16) + '" cy="' + (48 + r * 16) + '" r="4"' + dl(0.9 + (r * 4 + c) * 0.03, 1.8 + c * 0.2) + "/>";
            }).join("");
          }).join(""))
      },
      {
        title: "A question finds the closest notes",
        text: "The visitor's question is turned into a vector the same way. FAISS returns the 4 chunks of my notes that are closest in meaning.",
        pass: "Question + top 4 chunks",
        svg: svg("A question bubble searches the index and four matching chunks light up",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-ac" x="8" y="20" width="118" height="30" rx="15"/>' + txt(67, 39, "What has he built?", "w-tw", "middle") + "</g>" +
          '<path class="w-dash w-march" d="M67 52 V78 H120"/>' +
          '<rect class="w-sf w-pop" x="122" y="54" width="70" height="70" rx="10"' + d(0.3) + "/>" +
          [0, 1, 2].map(function (r) {
            return [0, 1, 2].map(function (c) {
              var hit = [0, 4, 5, 7].indexOf(r * 3 + c) >= 0;
              return '<circle class="' + (hit ? "w-ac" : "w-al") + ' w-pop" cx="' + (139 + c * 18) + '" cy="' + (71 + r * 18) + '" r="' + (hit ? 5 : 4) + '"' + d(0.45 + (r * 3 + c) * 0.04) + "/>";
            }).join("");
          }).join("") +
          [0, 1, 2, 3].map(function (i) {
            return '<path class="w-dash" d="M194 89 L222 ' + (30 + i * 26) + '"/>' +
              '<g class="w-growx"' + d(0.9 + i * 0.15) + '><rect class="w-sf" x="224" y="' + (20 + i * 26) + '" width="88" height="20" rx="5"/>' + lines(232, 28 + i * 26, [60], 0, "w-al") + "</g>";
          }).join("") +
          txt(268, 132, "top 4 chunks", "", "middle"))
      },
      {
        title: "The model answers only from those notes",
        text: "GPT-OSS 120B on Groq writes the answer using only the retrieved chunks. If the answer isn't in my notes, it says it doesn't know instead of guessing.",
        pass: "Answer, word by word",
        svg: svg("Chunks and the question feed GPT-OSS 120B on Groq, which writes a grounded answer",
          [0, 1, 2, 3].map(function (i) {
            return '<rect class="w-sf w-pop" x="10" y="' + (18 + i * 22) + '" width="70" height="16" rx="4"' + d(0.1 + i * 0.08) + "/>";
          }).join("") +
          '<rect class="w-ac w-pop" x="10" y="108" width="70" height="18" rx="9"' + d(0.45) + "/>" + txt(45, 121, "question", "w-tw", "middle") +
          '<path class="w-dash w-march" d="M84 70 H112"/>' +
          '<g class="w-pop"' + d(0.6) + '><g class="w-pulse"' + dl(0, 1.4) + '><rect class="w-ink" x="114" y="40" width="92" height="60" rx="12"/></g>' +
          '<text x="160" y="66" class="w-tb" text-anchor="middle" style="fill:var(--bg)">GPT-OSS</text>' + '<text x="160" y="82" text-anchor="middle" style="fill:var(--bg)">120B · Groq</text></g>' +
          '<path class="w-dash w-march" d="M208 70 H230"/>' +
          '<rect class="w-sf w-pop" x="232" y="26" width="80" height="78" rx="10"' + d(0.9) + "/>" +
          [56, 64, 48, 60, 36].map(function (w, i) {
            return '<rect class="w-al w-growx" x="242" y="' + (40 + i * 11) + '" width="' + w + '" height="4" rx="2"' + d(1.1 + i * 0.18) + "/>";
          }).join("") +
          '<g class="w-pop"' + d(2.0) + '><rect class="w-sf" x="196" y="112" width="120" height="20" rx="10"/>' + txt(256, 125, "no match → “I don't know”", "", "middle", ' style="font-size:7.6px"') + "</g>")
      },
      {
        title: "The answer streams onto this page",
        text: "A FastAPI service in Docker on Render streams the reply word by word (Server-Sent Events). CORS limited to this site, rate limits and a prompt-injection guard keep it safe.",
        pass: "Same AI, now for the voice mic",
        svg: svg("Words stream from a FastAPI server into the chat panel on this site",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-sf" x="10" y="34" width="78" height="72" rx="8"/>' +
          txt(49, 54, "FastAPI", "w-tb", "middle") + txt(49, 68, "Docker", "", "middle") + txt(49, 81, "on Render", "", "middle") + "</g>" +
          '<path class="w-sk" d="M90 70 H164"/>' +
          packet("M92 70 H162", 1.2, 0.5, "w-ac", 3.2) + packet("M92 70 H162", 1.2, 0.9, "w-ac", 3.2) +
          txt(127, 62, "SSE", "w-ta", "middle") +
          '<g class="w-pop"' + d(0.3) + '><path class="w-al" d="M120 88 l14 5 v9 c0 8 -7 13 -14 16 c-7 -3 -14 -8 -14 -16 v-9 z"/>' + txt(127, 132, "CORS · limits", "", "middle") + "</g>" +
          '<rect class="w-sf w-pop" x="166" y="14" width="146" height="112" rx="12"' + d(0.4) + "/>" +
          txt(178, 32, "Ask my AI", "w-ti") + '<circle class="w-grn w-blink" cx="294" cy="29" r="3.5"' + dl(0.5, 1) + "/>" +
          '<rect class="w-ac w-pop" x="232" y="40" width="70" height="16" rx="8"' + d(0.6) + "/>" +
          '<rect class="w-at w-pop" x="176" y="64" width="126" height="52" rx="8"' + d(0.8) + "/>" +
          [["184", "76", 30], ["218", "76", 44], ["266", "76", 26], ["184", "88", 50], ["238", "88", 36], ["184", "100", 40], ["228", "100", 22]].map(function (w, i) {
            return '<rect class="w-al w-growx" x="' + w[0] + '" y="' + w[1] + '" width="' + w[2] + '" height="4" rx="2"' + d(1.0 + i * 0.16) + "/>";
          }).join(""))
      },
      {
        title: "The voice mic understands sentences",
        text: "When the mic hears a sentence it doesn't know, like “can you make it darker”, the /intent endpoint maps it to one action from a fixed list. The server checks the answer, so the model can't do anything outside that list.",
        pass: "",
        svg: svg("A spoken sentence is mapped to the dark-mode action and the page turns dark",
          '<g class="w-pop"' + d(0.1) + '><circle class="w-at w-wave" cx="34" cy="70" r="20"' + dl(0, 0.4) + '/><circle class="w-ac" cx="34" cy="70" r="18"/>' +
          '<rect x="29" y="58" width="10" height="16" rx="5" style="fill:#fff"/><path d="M25 70 a9 9 0 0 0 18 0 M34 79 v5" fill="none" stroke="#fff" stroke-width="2"/></g>' +
          '<g class="w-pop"' + d(0.4) + '><rect class="w-sf" x="62" y="54" width="104" height="32" rx="16"/>' + txt(114, 74, "“make it darker”", "w-ti", "middle") + "</g>" +
          '<path class="w-dash w-march" d="M168 70 H188"/>' +
          '<g class="w-pop"' + d(0.8) + '><rect class="w-ink" x="190" y="56" width="58" height="28" rx="8"/><text x="219" y="74" text-anchor="middle" style="fill:var(--bg)">dark</text></g>' +
          txt(219, 100, "1 of 16 actions", "", "middle") +
          '<path class="w-dash w-march" d="M250 70 H262"/>' +
          '<g class="w-pop"' + d(1.1) + '><rect class="w-sf w-dark" x="264" y="36" width="50" height="68" rx="6"' + dl(0, 1.6) + "/>" + lines(271, 50, [36, 28, 32], 9, "w-al") + "</g>")
      }
    ]
  };

  /* ======================= AI Readmission Risk Analyzer ======================= */
  W["readmission-risk"] = {
    intro: "How a discharge note becomes a risk score and an action, in five parts.",
    steps: [
      {
        title: "3,000 synthetic patients",
        text: "A MIMIC-style synthetic cohort: each patient has a structured record (age, labs, vitals, medications, prior admissions) and a doctor's discharge note. Real MIMIC data needs credentialed access, so the data is generated.",
        pass: "Records + discharge notes",
        svg: svg("A grid of patient cards next to one patient's record and handwritten-style note",
          [0, 1, 2, 3].map(function (r) {
            return [0, 1, 2, 3, 4].map(function (c) {
              return '<g class="w-pop"' + d(0.05 + (r * 5 + c) * 0.035) + '><rect class="w-sf" x="' + (10 + c * 26) + '" y="' + (14 + r * 28) + '" width="22" height="24" rx="4"/>' +
                '<circle class="w-al" cx="' + (21 + c * 26) + '" cy="' + (22 + r * 28) + '" r="4"/><rect class="w-ln" x="' + (15 + c * 26) + '" y="' + (29 + r * 28) + '" width="12" height="3" rx="1.5"/></g>';
            }).join("");
          }).join("") +
          txt(72, 132, "3,000 admissions", "w-ti", "middle") +
          '<path class="w-dash w-march" d="M142 70 H160"/>' +
          '<g class="w-pop"' + d(0.9) + '><rect class="w-sf" x="162" y="12" width="70" height="116" rx="8"/>' + txt(170, 28, "Record", "w-ti") +
          ["Age 73", "LOS 3 d", "Prior 2", "SpO2 91%", "6 meds"].map(function (s, i) { return txt(170, 46 + i * 15, s); }).join("") + "</g>" +
          '<g class="w-pop"' + d(1.1) + '><rect class="w-sf" x="240" y="12" width="72" height="116" rx="8"/>' + txt(248, 28, "Note", "w-ti") +
          lines(248, 38, [56, 48, 54, 40, 52, 46, 30, 50, 36], 9, "w-al") + "</g>")
      },
      {
        title: "Reading the doctor's note (NLP)",
        text: "The note becomes features: TF-IDF and Word2Vec capture the wording, and six rule-based flags pick up warning signs like low social support, no follow-up or instability at discharge.",
        pass: "Note features + EHR fields",
        svg: svg("Risk phrases are highlighted in a note and become warning flags",
          '<rect class="w-sf w-pop" x="10" y="12" width="150" height="116" rx="8"' + d(0.1) + "/>" +
          lines(22, 26, [120, 96, 126, 88, 116, 104, 122, 70], 12) +
          '<rect class="w-red w-growx" x="50" y="35" width="70" height="8" rx="2" style="--d:.5s;fill-opacity:.35"/>' +
          '<rect class="w-amb w-growx" x="22" y="59" width="80" height="8" rx="2" style="--d:.8s;fill-opacity:.4"/>' +
          '<rect class="w-red w-growx" x="60" y="83" width="62" height="8" rx="2" style="--d:1.1s;fill-opacity:.35"/>' +
          '<path class="w-dash w-march" d="M162 70 H182"/>' +
          [["Low social support", "w-red"], ["Poor adherence", "w-amb"], ["No follow-up", "w-red"], ["Unstable discharge", "w-red"]].map(function (f, i) {
            return '<g class="w-slide"' + d(1.2 + i * 0.2) + '><g class="w-blink"' + dl(0, 2 + i * 0.3) + '><rect class="w-sf" x="184" y="' + (16 + i * 28) + '" width="128" height="22" rx="11"/>' +
              '<circle class="' + f[1] + '" cx="196" cy="' + (27 + i * 28) + '" r="4"/>' + txt(206, 30 + i * 28, f[0], "w-ti") + "</g></g>";
          }).join(""))
      },
      {
        title: "Training and comparing models",
        text: "Logistic Regression, Random Forest and XGBoost are compared on structured data alone and with the note features. Adding the notes lifts AUC-ROC from 0.733 to 0.777.",
        pass: "Trained model",
        svg: svg("Two bars compare AUC: structured only 0.733 and with notes 0.777",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-sf" x="10" y="20" width="64" height="40" rx="8"/>' + txt(42, 44, "EHR", "w-tb", "middle") + "</g>" +
          '<g class="w-pop"' + d(0.25) + '><rect class="w-at" x="10" y="80" width="64" height="40" rx="8"/>' + txt(42, 104, "Notes", "w-tb", "middle") + "</g>" +
          '<path class="w-dash w-march" d="M76 40 H96 V70 H112 M76 100 H96 V70"/>' +
          '<g class="w-pop"' + d(0.5) + '><rect class="w-ink" x="114" y="50" width="62" height="40" rx="8"/>' +
          '<text x="145" y="67" text-anchor="middle" style="fill:var(--bg)">LR · RF</text><text x="145" y="80" text-anchor="middle" style="fill:var(--bg)">XGBoost</text></g>' +
          txt(194, 14, "AUC-ROC (test set)", "w-ti") +
          '<line class="w-sk" x1="194" y1="122" x2="312" y2="122"/>' +
          '<rect class="w-al w-grow" x="206" y="' + (122 - 79) + '" width="36" height="79" rx="4"' + d(0.9) + "/>" +
          '<g class="w-bars" style="--s:.95;--l:2.4s"><rect class="w-ac w-grow" x="262" y="' + (122 - 84) + '" width="36" height="84" rx="4"' + d(1.2) + "/></g>" +
          txt(224, 37, "0.733", "w-ti", "middle") + '<text x="280" y="32" class="w-ta w-fade" text-anchor="middle" style="--d:1.6s;font-weight:600">0.777</text>' +
          txt(224, 134, "structured", "", "middle") + txt(280, 134, "+ notes", "", "middle"))
      },
      {
        title: "Explaining each prediction (SHAP)",
        text: "SHAP shows why the model scored a patient the way it did: red factors push the risk up, green ones pull it down. Discharge instability and poor medication adherence matter most overall.",
        pass: "Risk score + reasons",
        svg: svg("SHAP bars: red factors push risk up and green factors pull it down",
          '<line class="w-sk" x1="170" y1="12" x2="170" y2="130"/>' +
          [["Discharge instability", 110, 1], ["Poor adherence", 86, 1], ["Prior admissions", 52, 1], ["Follow-up booked", 44, 0], ["Family support", 30, 0]].map(function (f, i) {
            var y = 18 + i * 23, up = f[2] === 1;
            return txt(up ? 164 : 176, y + 11, f[0], "", up ? "end" : "start", ' style="font-size:9px"') +
              (up ? '<rect class="w-red w-growx" x="172" y="' + y + '" width="' + (f[1] * 1.25) + '" height="14" rx="3"' + d(0.3 + i * 0.18) + "/>"
                  : '<rect class="w-grn w-growxr" x="' + (168 - f[1] * 1.25) + '" y="' + y + '" width="' + (f[1] * 1.25) + '" height="14" rx="3"' + d(0.3 + i * 0.18) + "/>");
          }).join("") +
          txt(242, 136, "raises risk →", "w-tr", "middle") + txt(98, 136, "← lowers risk", "w-tg", "middle"))
      },
      {
        title: "A score and an action, before readmission",
        text: "The Streamlit dashboard shows each patient's risk (low, medium or high), their record, and their note as a handwritten page, and suggests what to do next, like a follow-up call within 48 hours.",
        pass: "",
        svg: svg("A risk gauge swings into the high zone and suggested actions appear",
          gauge(80, 100, 56, 58, 0.4) +
          '<text x="80" y="128" class="w-tb w-fade" text-anchor="middle" style="--d:1.3s;fill:#DC2626">High risk</text>' +
          [["Follow-up call in 48 h", "w-red"], ["Medication counseling", "w-amb"], ["Discharge planning review", "w-al"]].map(function (a, i) {
            return '<g class="w-slide"' + d(1.4 + i * 0.25) + '><rect class="w-sf" x="162" y="' + (22 + i * 34) + '" width="150" height="26" rx="8"/>' +
              '<rect class="' + a[1] + '" x="170" y="' + (31 + i * 34) + '" width="8" height="8" rx="2"/>' + txt(184, 39 + i * 34, a[0], "w-ti", "", ' style="font-size:9px"') + "</g>";
          }).join(""))
      }
    ]
  };

  /* ======================= Power BI Readmission Dashboard ======================= */
  W["powerbi-readmission"] = {
    intro: "From the model's output to a report anyone can explore, in four parts.",
    steps: [
      {
        title: "One flat file from Python",
        text: "A Python script exports one row per patient: profile, stay, vitals, labs, medications, the six NLP flags, predicted risk and the actual outcome, 39 columns in one CSV.",
        pass: "patients.csv → Power BI",
        svg: svg("A Python script writes rows into a CSV table",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-ink" x="10" y="38" width="92" height="64" rx="10"/>' +
          '<text x="56" y="64" class="w-tb" text-anchor="middle" style="fill:var(--bg)">Python</text><text x="56" y="80" text-anchor="middle" style="fill:var(--bg)">export.py</text></g>' +
          '<path class="w-dash w-march" d="M104 70 H130"/>' +
          '<rect class="w-sf w-pop" x="132" y="12" width="180" height="116" rx="8"' + d(0.3) + "/>" +
          '<rect class="w-at" x="132" y="12" width="180" height="18" rx="8"/>' +
          ["id", "age", "dx", "risk", "flags", "…"].map(function (h, i) { return txt(142 + i * 29, 25, h, "w-ti"); }).join("") +
          [0, 1, 2, 3, 4, 5].map(function (r) {
            return '<g class="w-fade"' + d(0.5 + r * 0.18) + ">" + [0, 1, 2, 3, 4].map(function (c) {
              return '<rect class="' + (c === 3 ? (r % 3 === 0 ? "w-red" : r % 3 === 1 ? "w-amb" : "w-grn") : "w-ln") + '" x="' + (142 + c * 29) + '" y="' + (40 + r * 14) + '" width="' + (c === 3 ? 14 : 20) + '" height="4" rx="2"/>';
            }).join("") + "</g>";
          }).join("") +
          txt(222, 136, "3,000 rows · 39 columns", "", "middle"))
      },
      {
        title: "A clean model with DAX measures",
        text: "Power Query sets each column's type. DAX measures calculate the readmission rate, average predicted risk and high-risk counts, and every visual reuses them.",
        pass: "Measures for every visual",
        svg: svg("A DAX formula is written and a KPI tile shows the readmission rate",
          '<rect class="w-ink w-pop" x="10" y="20" width="190" height="100" rx="10"' + d(0.1) + "/>" +
          ['<tspan style="fill:#F2C94C">Readmission %</tspan> =', "  DIVIDE(", "    [Readmitted],", "    [Patients]", "  )"].map(function (s, i) {
            return '<text x="22" y="' + (42 + i * 16) + '" class="w-fade" style="--d:' + (0.4 + i * 0.25) + 's;fill:var(--bg)">' + s + "</text>";
          }).join("") +
          '<path class="w-dash w-march" d="M202 70 H222"/>' +
          '<g class="w-pop"' + d(1.8) + '><rect class="w-sf" x="224" y="36" width="88" height="68" rx="10"/>' + txt(268, 54, "Readmission", "", "middle") +
          '<text x="268" y="84" class="w-tb" text-anchor="middle" style="font-size:20px">19.7%</text></g>')
      },
      {
        title: "Slicers cross-filter every visual",
        text: "Slicers for diagnosis, age group and insurance filter every chart at once, and risk is colored green, amber or red to match the Streamlit app.",
        pass: "Right-click a patient",
        svg: svg("Choosing a diagnosis slicer changes the bar chart",
          ["Heart failure", "COPD", "Sepsis", "Stroke"].map(function (s, i) {
            return '<g class="w-pop"' + d(0.1 + i * 0.1) + '><rect class="' + (i === 0 ? "w-ac w-blink" : "w-sf") + '" x="10" y="' + (16 + i * 28) + '" width="96" height="22" rx="11"' + (i === 0 ? dl(0, 1.4) : "") + "/>" +
              txt(58, 31 + i * 28, s, i === 0 ? "w-tw" : "w-ti", "middle") + "</g>";
          }).join("") +
          '<line class="w-sk" x1="130" y1="124" x2="312" y2="124"/>' +
          [[70, "w-grn", 0.5], [52, "w-amb", 0.7], [96, "w-red", 0.6], [40, "w-grn", 0.8], [64, "w-amb", 0.5]].map(function (b, i) {
            return '<g class="w-bars" style="--s:' + b[2] + ";--l:" + (1.6 + i * 0.05) + 's"><rect class="' + b[1] + ' w-grow" x="' + (140 + i * 34) + '" y="' + (124 - b[0]) + '" width="24" height="' + b[0] + '" rx="3"' + d(0.5 + i * 0.1) + "/></g>";
          }).join(""))
      },
      {
        title: "Drill through to any patient",
        text: "One drillthrough page serves all 3,000 patients. Right-click a patient to see their profile, risk gauge, vitals and labs against normal ranges, NLP flags and their full clinical note.",
        pass: "",
        svg: svg("Right-clicking a patient row opens their detail page with a risk gauge",
          '<rect class="w-sf w-pop" x="10" y="14" width="140" height="112" rx="8"' + d(0.1) + "/>" +
          [0, 1, 2, 3, 4, 5].map(function (r) {
            return '<rect class="' + (r === 2 ? "w-at" : "w-ln") + '" x="18" y="' + (24 + r * 16) + '" width="' + (r === 2 ? 124 : 100) + '" height="' + (r === 2 ? 12 : 4) + '" rx="3"' + (r === 2 ? "" : ' transform="translate(0 4)"') + "/>";
          }).join("") +
          '<g class="w-pop"' + d(0.7) + '><rect class="w-sf" x="96" y="66" width="96" height="22" rx="5"/>' + txt(104, 80, "Drill through ▸", "w-ti") + "</g>" +
          '<path class="w-ink w-pop" d="M90 56 l0 14 l4 -4 l3 6 l3 -1 l-3 -6 l5 0 z"' + d(0.5) + "/>" +
          '<g class="w-slide"' + d(1.1) + '><rect class="w-sf" x="200" y="10" width="112" height="120" rx="10"/>' + txt(210, 28, "Patient detail", "w-ti") +
          '<g transform="translate(0 -6)">' + gauge(256, 84, 30, 40, 1.5) + "</g>" + lines(212, 94, [88, 70, 80], 9, "w-al") + "</g>")
      }
    ]
  };

  /* ======================= NBA scraping ======================= */
  W["nba-analysis"] = {
    intro: "From web pages to charts in four parts.",
    steps: [
      {
        title: "Fetching the stats pages",
        text: "Requests downloads the season stats pages from Basketball-Reference with real browser headers, waits between requests to stay polite, and retries if the site is busy.",
        pass: "Raw HTML",
        svg: svg("Stats web pages are downloaded one by one into the scraper",
          [0, 1, 2].map(function (i) {
            return '<g class="w-pop"' + d(0.1 + i * 0.15) + '><rect class="w-sf" x="' + (10 + i * 8) + '" y="' + (16 + i * 10) + '" width="110" height="80" rx="6"/>' +
              '<rect class="w-at" x="' + (10 + i * 8) + '" y="' + (16 + i * 10) + '" width="110" height="12" rx="6"/>' + "</g>";
          }).join("") +
          lines(34, 56, [80, 70, 84, 64, 76], 9) +
          txt(80, 130, "basketball-reference.com", "", "middle") +
          '<path class="w-sk" d="M142 70 H214"/>' + packet("M144 70 H212", 1.6, 0.6, "w-amb", 4) + packet("M144 70 H212", 1.6, 1.4, "w-amb", 4) +
          txt(176, 58, "every 4 s", "", "middle") +
          '<g class="w-pop"' + d(0.5) + '><rect class="w-ink" x="216" y="40" width="96" height="60" rx="10"/><text x="264" y="66" class="w-tb" text-anchor="middle" style="fill:var(--bg)">requests</text><text x="264" y="82" text-anchor="middle" style="fill:var(--bg)">+ retries</text></g>')
      },
      {
        title: "Parsing tables with BeautifulSoup",
        text: "BeautifulSoup finds the team stats table in the HTML, including tables the site hides inside HTML comments, and turns each row into a clean record.",
        pass: "Structured rows",
        svg: svg("HTML table tags are parsed into rows of data",
          '<rect class="w-ink w-pop" x="10" y="16" width="130" height="108" rx="8"' + d(0.1) + "/>" +
          ["<table id=", "  per_game>", " <tr>", "  <td>BOS", "  <td>120.6", " </tr>"].map(function (s, i) {
            return '<text x="20" y="' + (36 + i * 16) + '" class="w-fade" style="--d:' + (0.2 + i * 0.12) + 's;fill:var(--bg)">' + s.replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</text>";
          }).join("") +
          '<path class="w-dash w-march" d="M142 70 H164"/>' +
          '<rect class="w-sf w-pop" x="166" y="16" width="146" height="108" rx="8"' + d(0.6) + "/>" +
          '<rect class="w-at" x="166" y="16" width="146" height="18" rx="8"/>' + txt(178, 29, "Team", "w-ti") + txt(240, 29, "PTS", "w-ti") + txt(278, 29, "AST", "w-ti") +
          [0, 1, 2, 3, 4].map(function (r) {
            return '<g class="w-slide"' + d(0.8 + r * 0.15) + '><rect class="w-ln" x="178" y="' + (44 + r * 16) + '" width="40" height="5" rx="2"/><rect class="w-al" x="240" y="' + (44 + r * 16) + '" width="22" height="5" rx="2"/><rect class="w-al" x="278" y="' + (44 + r * 16) + '" width="18" height="5" rx="2"/></g>';
          }).join(""))
      },
      {
        title: "Cleaning and analyzing with Pandas",
        text: "Pandas converts the columns to numbers and computes summary statistics such as the mean, median and range of points per game for each season. Each run is saved as a CSV and compared with the last one.",
        pass: "Clean data",
        svg: svg("A data table with the points column highlighted and summary statistics",
          '<rect class="w-sf w-pop" x="10" y="14" width="150" height="112" rx="8"' + d(0.1) + "/>" +
          '<rect class="w-at w-grow" x="98" y="14" width="34" height="112"' + d(0.5) + "/>" +
          txt(115, 30, "PTS", "w-ta", "middle") +
          [0, 1, 2, 3, 4, 5].map(function (r) { return lines(20, 42 + r * 13, [60], 0) + '<rect class="w-ac" x="104" y="' + (42 + r * 13) + '" width="22" height="3" rx="1.5"/>'; }).join("") +
          '<path class="w-dash w-march" d="M162 70 H182"/>' +
          [["mean", "114.2"], ["median", "113.9"], ["max", "123.3"]].map(function (s, i) {
            return '<g class="w-slide"' + d(0.8 + i * 0.2) + '><rect class="w-sf" x="184" y="' + (22 + i * 34) + '" width="128" height="26" rx="8"/>' + txt(196, 39 + i * 34, s[0]) + txt(300, 39 + i * 34, s[1], "w-ti", "end") + "</g>";
          }).join("") +
          txt(248, 134, "example values", "", "middle"))
      },
      {
        title: "Charts, live in the browser",
        text: "Matplotlib and Seaborn draw the charts of performance trends, and the Streamlit app runs the whole pipeline live: pick a season, click once, and watch it scrape, analyze and chart.",
        pass: "",
        svg: svg("A bar chart grows, a line chart draws and scatter points appear",
          '<rect class="w-sf w-pop" x="10" y="14" width="96" height="112" rx="8"' + d(0.1) + "/>" +
          [46, 70, 38, 84, 58].map(function (h, i) {
            return '<rect class="' + (i === 3 ? "w-ac" : "w-al") + ' w-grow" x="' + (20 + i * 16) + '" y="' + (116 - h) + '" width="11" height="' + h + '" rx="2"' + d(0.3 + i * 0.1) + "/>";
          }).join("") +
          '<rect class="w-sf w-pop" x="112" y="14" width="96" height="112" rx="8"' + d(0.2) + "/>" +
          '<path class="w-st w-draw" pathLength="100" d="M120 104 L138 92 L154 98 L170 70 L186 76 L200 44"' + d(0.6) + "/>" +
          '<rect class="w-sf w-pop" x="214" y="14" width="98" height="112" rx="8"' + d(0.3) + "/>" +
          [[228, 96], [240, 80], [252, 88], [262, 64], [276, 70], [288, 46], [298, 54], [246, 104]].map(function (p, i) {
            return '<circle class="w-ac w-pop" cx="' + p[0] + '" cy="' + p[1] + '" r="4"' + d(0.9 + i * 0.08) + "/>";
          }).join("") +
          '<g class="w-float" style="--l:1.8s"><circle class="w-amb" cx="200" cy="44" r="4"/></g>')
      }
    ]
  };

  /* ======================= EV market ======================= */
  W["ev-market"] = {
    intro: "From 150,413 registration records to one dashboard, in four parts.",
    steps: [
      {
        title: "150,413 EV registration records",
        text: "The dataset lists each registered electric vehicle with its model year, make and model, EV type (battery or plug-in hybrid), electric range, location and clean-fuel (CAFV) eligibility.",
        pass: "Raw records",
        svg: svg("Rows of EV registration records stack up",
          '<rect class="w-sf w-pop" x="10" y="12" width="300" height="116" rx="8"' + d(0.1) + "/>" +
          '<rect class="w-at" x="10" y="12" width="300" height="18" rx="8"/>' +
          ["Year", "Make", "Type", "Range", "State", "CAFV"].map(function (h, i) { return txt(20 + i * 49, 25, h, "w-ti"); }).join("") +
          [0, 1, 2, 3, 4, 5].map(function (r) {
            return '<g class="w-slide"' + d(0.3 + r * 0.12) + ">" + [0, 1, 2, 3, 4, 5].map(function (c) {
              return '<rect class="' + (c === 2 ? (r % 4 === 3 ? "w-amb" : "w-ac") : "w-ln") + '" x="' + (20 + c * 49) + '" y="' + (40 + r * 14) + '" width="' + (c === 2 ? 22 : 30) + '" height="4" rx="2"/>';
            }).join("") + "</g>";
          }).join(""))
      },
      {
        title: "Cleaning the data",
        text: "Records before model year 2010 are dropped to focus on modern EVs, rows with missing or inconsistent electric range are removed, and BEV and PHEV labels are standardized.",
        pass: "Clean records",
        svg: svg("Bad rows are crossed out and removed while clean rows pass through a filter",
          [0, 1, 2, 3, 4].map(function (r) {
            var bad = r === 1 || r === 3;
            return '<g class="w-pop"' + d(0.1 + r * 0.1) + '><rect class="w-sf" x="10" y="' + (16 + r * 23) + '" width="110" height="17" rx="4"/>' + lines(18, 23 + r * 23, [70], 0) +
              (bad ? '<path d="M126 ' + (20 + r * 23) + " l9 9 m0 -9 l-9 9\" stroke=\"#EF4444\" stroke-width=\"2.4\" class=\"w-pop\" style=\"--d:" + (0.8 + r * 0.1) + 's"/>' : "") + "</g>";
          }).join("") +
          txt(66, 134, "before 2010 · missing range", "w-tr", "middle") +
          '<path class="w-pop w-at" d="M150 22 H230 L202 64 V102 L178 114 V64 Z" style="--d:.5s;stroke:var(--accent);stroke-width:1.4"/>' +
          packet("M190 30 V112", 1.4, 1.1, "w-ac", 4) +
          '<path class="w-dash w-march" d="M234 70 H252"/>' +
          [0, 1, 2].map(function (r) {
            return '<g class="w-slide"' + d(1.2 + r * 0.15) + '><rect class="w-sf" x="254" y="' + (36 + r * 24) + '" width="58" height="17" rx="4"/>' + lines(262, 43 + r * 24, [40], 0, "w-al") + "</g>";
          }).join(""))
      },
      {
        title: "Headline KPIs",
        text: "Four KPI tiles summarize the market: 150,413 vehicles, of which 77.6% are battery electric and 22.4% plug-in hybrid, with an average electric range of 67.8 miles.",
        pass: "KPIs + views",
        svg: svg("Four KPI tiles appear: total vehicles, BEV share, PHEV share and average range",
          [["150,413", "vehicles"], ["77.6%", "battery electric"], ["22.4%", "plug-in hybrid"], ["67.8 mi", "avg range"]].map(function (k, i) {
            var x = 10 + (i % 2) * 154, y = 12 + Math.floor(i / 2) * 62;
            return '<g class="w-pop"' + d(0.15 + i * 0.18) + '><rect class="w-sf" x="' + x + '" y="' + y + '" width="146" height="54" rx="10"/>' +
              '<text x="' + (x + 14) + '" y="' + (y + 28) + '" class="w-tb" style="font-size:17px">' + k[0] + "</text>" + txt(x + 14, y + 44, k[1]) + "</g>";
          }).join(""))
      },
      {
        title: "One interactive dashboard",
        text: "Registrations by model year climb to a peak of 37,100 in 2023, Tesla alone is 52.7% of vehicles, and filters drill into a state or EV type. It's published on Tableau Public.",
        pass: "",
        svg: svg("An area chart rises to a 2023 peak beside a bar chart where Tesla leads",
          '<rect class="w-sf w-pop" x="10" y="12" width="170" height="116" rx="8"' + d(0.1) + "/>" +
          '<path class="w-at w-fade" d="M20 116 L40 112 L60 106 L80 100 L100 90 L120 76 L140 56 L158 28 L170 112 Z"' + d(1.2) + "/>" +
          '<path class="w-st w-draw" pathLength="100" d="M20 116 L40 112 L60 106 L80 100 L100 90 L120 76 L140 56 L158 28 L170 112"' + d(0.3) + "/>" +
          '<g class="w-pulse" style="--l:1.8s"><circle class="w-amb w-fade" cx="158" cy="28" r="4.5"' + d(1.3) + "/></g>" +
          txt(150, 22, "2023: 37.1K", "w-ti", "end") +
          '<rect class="w-sf w-pop" x="188" y="12" width="124" height="116" rx="8"' + d(0.2) + "/>" +
          [["Tesla", 100, "52.7%"], ["Nissan", 20], ["Chevrolet", 18], ["Ford", 11], ["BMW", 9]].map(function (b, i) {
            return txt(196, 32 + i * 21, b[0], "", "", ' style="font-size:8.5px"') +
              '<rect class="' + (i === 0 ? "w-ac" : "w-al") + ' w-growx" x="240" y="' + (25 + i * 21) + '" width="' + (b[1] * 0.6) + '" height="9" rx="2"' + d(0.6 + i * 0.12) + "/>";
          }).join("") + '<text x="296" y="32.5" text-anchor="end" class="w-tw w-fade" style="--d:1.1s;font-size:8px">52.7%</text>')
      }
    ]
  };

  /* ======================= Sokoban ======================= */
  var cell = 20;
  function sokoBoard(ox, oy, extra) {
    var map = ["#######", "#  .  #", "# $ # #", "#  @  #", "#######"];
    var out = "";
    map.forEach(function (row, r) {
      row.split("").forEach(function (ch, c) {
        var x = ox + c * cell, y = oy + r * cell;
        if (ch === "#") out += '<rect class="w-ink" x="' + x + '" y="' + y + '" width="' + (cell - 1) + '" height="' + (cell - 1) + '" rx="2"/>';
        else out += '<rect class="w-sf" x="' + x + '" y="' + y + '" width="' + (cell - 1) + '" height="' + (cell - 1) + '" rx="2"/>';
        if (ch === ".") out += '<circle cx="' + (x + 9.5) + '" cy="' + (y + 9.5) + '" r="5" fill="none" stroke="#E0A93B" stroke-width="2"/>';
      });
    });
    return out + (extra || "");
  }
  W["sokoban"] = {
    intro: "How the AI solves a level, in four parts.",
    steps: [
      {
        title: "Every position is a state",
        text: "The solver treats a level as a graph. A state is just the crate positions plus the area the player can reach, so walking around without pushing doesn't create new states. That keeps the search small.",
        pass: "The level as a graph",
        svg: svg("A Sokoban board where the player's reachable area lights up",
          '<g class="w-pop"' + d(0.1) + ">" + sokoBoard(14, 20) + "</g>" +
          [[1, 1], [2, 1], [4, 1], [5, 1], [1, 2], [1, 3], [2, 3], [4, 3], [5, 3], [5, 2]].map(function (p, i) {
            return '<rect class="w-al w-fade" style="fill-opacity:.5;--d:' + (0.6 + i * 0.06) + 's" x="' + (14 + p[0] * cell + 2) + '" y="' + (20 + p[1] * cell + 2) + '" width="15" height="15" rx="2"/>';
          }).join("") +
          '<rect class="w-amb w-pop" x="' + (14 + 2 * cell + 2) + '" y="' + (20 + 2 * cell + 2) + '" width="15" height="15" rx="3"' + d(0.3) + "/>" +
          '<circle class="w-ac w-pop" cx="' + (14 + 3 * cell + 9.5) + '" cy="' + (20 + 3 * cell + 9.5) + '" r="6"' + d(0.4) + "/>" +
          '<g class="w-pop"' + d(1.3) + '><rect class="w-sf" x="172" y="34" width="140" height="72" rx="10"/>' + txt(184, 54, "state =", "w-ti") +
          txt(184, 72, "crate positions", "w-ta") + txt(184, 88, "+ reachable area", "w-ta") + "</g>")
      },
      {
        title: "Pruning dead ends early",
        text: "Before searching, the solver marks dead squares, like corners, where a crate could never reach a goal. Any push onto them, or into a frozen 2×2 block, is skipped.",
        pass: "Only useful pushes",
        svg: svg("Corner squares are marked with red crosses as dead squares",
          '<g class="w-pop"' + d(0.1) + ">" + sokoBoard(14, 20) + "</g>" +
          [[1, 1], [5, 1], [1, 3], [5, 3]].map(function (p, i) {
            var x = 14 + p[0] * cell, y = 20 + p[1] * cell;
            return '<path class="w-pop" d="M' + (x + 4) + " " + (y + 4) + " l11 11 m0 -11 l-11 11\" stroke=\"#EF4444\" stroke-width=\"2.6\" stroke-linecap=\"round\" style=\"--d:" + (0.5 + i * 0.2) + 's"/>';
          }).join("") +
          '<g class="w-pop"' + d(1.4) + '><rect class="w-sf" x="172" y="34" width="140" height="72" rx="10"/>' + txt(184, 56, "dead squares", "w-tr") +
          txt(184, 74, "corners, dead ends") + txt(184, 90, "→ never pushed onto") + "</g>")
      },
      {
        title: "Searching with A*, BFS or DFS",
        text: "A* (the default) follows the most promising pushes first, guided by each crate's distance to a goal. BFS finds the fewest pushes and DFS finds a valid path fast. On the hardest level, A* explores about 700 states.",
        pass: "A solution",
        svg: svg("A search tree expands and one path is highlighted to the goal",
          (function () {
            var nodes = [[160, 18], [96, 56], [160, 56], [224, 56], [64, 94], [120, 94], [190, 94], [250, 94], [190, 128]];
            var edges = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [3, 6], [3, 7], [6, 8]];
            var path = [0, 3, 6, 8];
            return edges.map(function (e, i) {
              var a = nodes[e[0]], b = nodes[e[1]], on = path.indexOf(e[0]) >= 0 && path.indexOf(e[1]) >= 0;
              return '<line class="w-fade" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (on ? "var(--accent)" : "var(--line-strong)") + '" stroke-width="' + (on ? 2.6 : 1.4) + '"' + d(0.2 + i * 0.12) + "/>";
            }).join("") + nodes.map(function (n, i) {
              var last = i === 8;
              return '<circle class="' + (path.indexOf(i) >= 0 ? "w-ac" : "w-al") + ' w-pop" cx="' + n[0] + '" cy="' + n[1] + '" r="' + (last ? 8 : 7) + '"' + d(0.1 + i * 0.12) + "/>" +
                (last ? '<g class="w-pulse" style="--l:1.8s"><circle cx="190" cy="128" r="11" fill="none" stroke="#E0A93B" stroke-width="2"/></g>' : "");
            }).join("");
          })() +
          '<g class="w-pop"' + d(1.4) + '><rect class="w-ink" x="10" y="108" width="98" height="26" rx="8"/><text x="59" y="125" text-anchor="middle" style="fill:var(--bg)">A* · ~700 states</text></g>')
      },
      {
        title: "Hint or watch the AI solve it",
        text: "Hint shows the walking path and the next crate to push. AI Solve plays the whole solution out. The solver runs in a Web Worker, so the game never freezes while it thinks.",
        pass: "",
        svg: svg("The player pushes the crate onto the goal",
          '<g class="w-pop"' + d(0.1) + ">" + sokoBoard(14, 20) + "</g>" +
          '<g class="w-push"><rect class="w-amb" x="' + (14 + 2 * cell + 2) + '" y="' + (20 + 2 * cell + 2) + '" width="15" height="15" rx="3"/>' +
          '<animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 0 -20; 0 -20; 0 0" keyTimes="0;0.3;0.55;0.9;1" dur="3s" repeatCount="indefinite"/></g>' +
          '<g><circle class="w-ac" cx="' + (14 + 2 * cell + 9.5) + '" cy="' + (20 + 3 * cell + 9.5) + '" r="6"/>' +
          '<animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 0 -20; 0 -20; 0 0" keyTimes="0;0.3;0.55;0.9;1" dur="3s" repeatCount="indefinite"/></g>' +
          '<g class="w-pop"' + d(0.6) + '><rect class="w-sf" x="172" y="20" width="140" height="30" rx="9"/>' + txt(184, 39, "▶ Hint", "w-ti") + "</g>" +
          '<g class="w-pop"' + d(0.8) + '><rect class="w-ac" x="172" y="56" width="140" height="30" rx="9"/>' + txt(184, 75, "▶ AI Solve", "w-tw") + "</g>" +
          '<g class="w-pop"' + d(1.0) + '><rect class="w-sf" x="172" y="92" width="140" height="30" rx="9"/>' + txt(184, 111, "runs in a Web Worker") + "</g>")
      }
    ]
  };

  /* ======================= Travel Buddy ======================= */
  var roads = '<path class="w-sk" d="M0 40 H320 M0 100 H320 M70 0 V140 M170 0 V140 M260 0 V140" style="stroke-width:7;stroke:var(--surface)"/>' +
    '<path class="w-sk" d="M0 40 H320 M0 100 H320 M70 0 V140 M170 0 V140 M260 0 V140"/>';
  W["travel-buddy"] = {
    intro: "Find yourself, measure, then go, in three parts.",
    steps: [
      {
        title: "Where am I?",
        text: "The app reads the phone's location and shows it on a Google Map, so a tourist in a new city sees exactly where they are.",
        pass: "Your location",
        svg: svg("A blue location dot pulses on a city map",
          '<rect class="w-at" x="0" y="0" width="320" height="140" rx="10"/>' + roads +
          '<circle class="w-al w-wave" cx="120" cy="70" r="14" style="--l:.3s"/>' +
          '<circle class="w-ac w-pop" cx="120" cy="70" r="8"' + d(0.3) + '/><circle cx="120" cy="70" r="3" fill="#fff"/>' +
          '<g class="w-pop"' + d(0.8) + '><rect class="w-sf" x="190" y="112" width="122" height="22" rx="11"/>' + txt(251, 127, "You are here", "w-ti", "middle") + "</g>")
      },
      {
        title: "How far is it?",
        text: "Pick a place and the app calculates the distance from where you are, so you can tell at a glance whether to walk or ride.",
        pass: "Distance to the place",
        svg: svg("A pin drops on a place and a dashed line measures the distance",
          '<rect class="w-at" x="0" y="0" width="320" height="140" rx="10"/>' + roads +
          '<circle class="w-ac" cx="70" cy="100" r="7"/>' +
          '<path class="w-dash w-draw" pathLength="100" d="M70 100 L260 40" style="--d:.7s;stroke-dasharray:4 5"/>' +
          '<g class="w-pop"' + d(0.3) + '><g class="w-float" style="--l:1.4s"><path d="M260 40 c-6 -8 -9 -12 -9 -16 a9 9 0 0 1 18 0 c0 4 -3 8 -9 16z" style="fill:#D0473E"/><circle cx="260" cy="24" r="3.2" fill="#fff"/></g></g>' +
          '<g class="w-pop"' + d(1.4) + '><rect class="w-ink" x="132" y="54" width="60" height="22" rx="11"/><text x="162" y="69" text-anchor="middle" style="fill:var(--bg)">distance</text></g>')
      },
      {
        title: "Getting there",
        text: "The Google Maps API supplies a route and real-time travel information, and the trip is followed live on the map, all in one simple screen instead of several apps.",
        pass: "",
        svg: svg("A route draws along the streets and a marker travels it to the pin",
          '<rect class="w-at" x="0" y="0" width="320" height="140" rx="10"/>' + roads +
          '<path class="w-st w-draw" pathLength="100" d="M70 100 V40 H170 V100 H260 V40" style="--d:.3s;--t:1.4s;stroke-width:4"/>' +
          packet("M70 100 V40 H170 V100 H260 V40", 4.2, 1.6, "w-ink", 5) +
          '<path d="M260 40 c-6 -8 -9 -12 -9 -16 a9 9 0 0 1 18 0 c0 4 -3 8 -9 16z" style="fill:#D0473E"/><circle cx="260" cy="24" r="3.2" fill="#fff"/>' +
          '<circle class="w-ac" cx="70" cy="100" r="7"/>')
      }
    ]
  };

  /* ======================= VR games ======================= */
  W["vr-games"] = {
    intro: "What goes into a believable VR game, in four parts.",
    steps: [
      {
        title: "Building the world",
        text: "3D assets are modeled in Blender and brought into Unity3D, where C# scripts turn them into two multiplayer games: Spaceship Shooting and Tennis.",
        pass: "A playable scene",
        svg: svg("A wireframe cube is modeled and placed into a game scene",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-sf" x="10" y="20" width="110" height="100" rx="10"/>' + txt(65, 38, "Blender", "w-ti", "middle") + "</g>" +
          '<path class="w-st w-draw" pathLength="100" d="M45 66 L65 56 L85 66 L85 96 L65 106 L45 96 Z M45 66 L65 76 L85 66 M65 76 V106"' + d(0.4) + "/>" +
          '<path class="w-dash w-march" d="M122 70 H150"/>' +
          '<g class="w-pop"' + d(0.9) + '><rect class="w-ink" x="152" y="20" width="160" height="100" rx="10"/><text x="232" y="38" text-anchor="middle" style="fill:var(--bg)">Unity3D · C#</text>' +
          '<path d="M164 106 L232 74 L300 106" stroke="var(--accent-light)" stroke-width="1.2" fill="none"/></g>' +
          '<g class="w-pop"' + d(1.2) + '><g class="w-spin" style="--l:1.4s"><path class="w-al" d="M222 74 L232 69 L242 74 L242 86 L232 91 L222 86 Z"/></g></g>')
      },
      {
        title: "Physics that feels real",
        text: "Hits, throws and bounces use physics-based interactions, so a tennis ball arcs, bounces and speeds up the way your hands expect it to.",
        pass: "",
        svg: svg("A tennis ball arcs over a net and bounces",
          '<line class="w-sk" x1="10" y1="122" x2="310" y2="122" style="stroke-width:2"/>' +
          '<rect class="w-ln w-grow" x="158" y="92" width="4" height="30"' + d(0.2) + "/>" +
          '<path class="w-dash" d="M30 110 Q100 0 160 70 Q190 116 210 120 Q250 60 296 100"/>' +
          '<circle r="7" style="fill:#C7E04A;stroke:#7A8F1E;stroke-width:1" data-still="210,115"><animateMotion dur="2.6s" repeatCount="indefinite" path="M30 110 Q100 0 160 70 Q190 116 210 120 Q250 60 296 100"/></circle>')
      },
      {
        title: "An AI opponent",
        text: "In single-player matches, an AI-driven opponent tracks the ball and returns it, so there's always someone to play against.",
        pass: "",
        svg: svg("An AI paddle follows a ball moving back and forth",
          '<rect class="w-at" x="10" y="14" width="300" height="112" rx="10"/>' +
          '<line x1="160" y1="14" x2="160" y2="126" stroke="var(--line-strong)" stroke-dasharray="4 5"/>' +
          '<rect class="w-ac" x="24" y="52" width="8" height="36" rx="4"/>' +
          '<g><rect class="w-ink" x="288" y="52" width="8" height="36" rx="4"/><animateTransform attributeName="transform" type="translate" values="0 -24; 0 26; 0 -24" dur="2.4s" repeatCount="indefinite"/></g>' +
          '<circle r="6" style="fill:#C7E04A" data-still="160,70"><animateMotion dur="2.4s" repeatCount="indefinite" path="M36 46 L282 96 L36 46"/></circle>' +
          txt(292, 40, "AI", "w-ti", "middle"))
      },
      {
        title: "Smooth frame rates",
        text: "Rendering is optimized to keep frame rates high and steady. Dropped frames break immersion and can cause motion sickness, so performance is a feature in VR.",
        pass: "",
        svg: svg("A frame-rate graph stays steady while a headset glows",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-ink" x="18" y="46" width="96" height="48" rx="18"/>' +
          '<g class="w-blink" style="--l:1s"><circle class="w-al" cx="48" cy="70" r="11"/><circle class="w-al" cx="84" cy="70" r="11"/></g></g>' +
          '<rect class="w-sf w-pop" x="136" y="22" width="176" height="96" rx="10"' + d(0.3) + "/>" + txt(148, 40, "frame rate", "w-ti") +
          '<line x1="146" y1="62" x2="302" y2="62" stroke="#22C55E" stroke-dasharray="3 4"/>' + txt(302, 58, "target", "w-tg", "end") +
          '<path class="w-st w-draw" pathLength="100" d="M146 66 L166 64 L186 67 L206 63 L226 65 L246 64 L266 66 L286 63 L302 64"' + d(0.6) + "/>" +
          txt(224, 108, "steady = no motion sickness", "", "middle"))
      }
    ]
  };

  /* ======================= Portfolio ======================= */
  W["portfolio"] = {
    intro: "What's going on behind this site, in six parts.",
    steps: [
      {
        title: "A career told as a data pipeline",
        text: "The home page is five stages, Ingest, Process, Build, Stack and Deploy, and a side rail fills each stage's ring as you scroll through it.",
        pass: "",
        svg: svg("Five pipeline stages fill one after another",
          '<line class="w-sk" x1="30" y1="62" x2="290" y2="62" style="stroke-width:4"/>' +
          '<line class="w-st w-draw" pathLength="100" x1="30" y1="62" x2="290" y2="62" style="--d:.2s;--t:2s;stroke-width:4"/>' +
          ["Ingest", "Process", "Build", "Stack", "Deploy"].map(function (s, i) {
            return '<circle class="w-sf" cx="' + (30 + i * 65) + '" cy="62" r="13"/>' +
              '<circle class="w-ac w-pop" cx="' + (30 + i * 65) + '" cy="62" r="13"' + d(0.3 + i * 0.4) + "/>" +
              '<text x="' + (30 + i * 65) + '" y="66" text-anchor="middle" class="w-tw w-fade" style="--d:' + (0.4 + i * 0.4) + 's">0' + (i + 1) + "</text>" +
              txt(30 + i * 65, 98, s, "w-ti", "middle");
          }).join(""))
      },
      {
        title: "Voice control with an AI fallback",
        text: "The mic uses the browser's Web Speech API for commands like “show projects”. Sentences it doesn't recognize go to the Ask my AI intent model, which picks the right action. The site can talk back too: Listen reads sections aloud, word by word.",
        pass: "",
        svg: svg("Sound waves from the mic become a command that scrolls the page",
          '<g class="w-pop"' + d(0.1) + '><circle class="w-at w-wave" cx="44" cy="70" r="22" style="--l:.3s"/><circle class="w-ac" cx="44" cy="70" r="20"/>' +
          '<rect x="39" y="57" width="10" height="17" rx="5" style="fill:#fff"/><path d="M35 70 a9 9 0 0 0 18 0 M44 79 v5" fill="none" stroke="#fff" stroke-width="2"/></g>' +
          '<g class="w-pop"' + d(0.5) + '><rect class="w-sf" x="80" y="54" width="104" height="32" rx="16"/>' + txt(132, 74, "“show projects”", "w-ti", "middle") + "</g>" +
          '<path class="w-dash w-march" d="M186 70 H206"/>' +
          '<g class="w-pop"' + d(0.9) + '><rect class="w-sf" x="208" y="14" width="104" height="112" rx="10"/>' +
          '<rect class="w-at" x="218" y="26" width="84" height="22" rx="5"/>' +
          '<rect class="w-ac w-blink" x="218" y="56" width="84" height="30" rx="5" style="--l:1.4s"/>' +
          '<rect class="w-at" x="218" y="94" width="84" height="22" rx="5"/></g>')
      },
      {
        title: "Search everything with Ctrl+K",
        text: "A command palette finds any section, project or paper, runs actions like switching the theme or downloading my resume, and sends anything else straight to Ask my AI as a question.",
        pass: "",
        svg: svg("A search box opens, a query is typed, and the matching result is highlighted",
          '<g class="w-pop"' + d(0.1) + '><rect class="w-sf" x="40" y="10" width="240" height="120" rx="12"/>' +
          '<circle cx="60" cy="31" r="6" fill="none" stroke="var(--accent)" stroke-width="2"/><path d="M64.5 35.5 L69 40" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>' +
          '<line x1="40" y1="48" x2="280" y2="48" stroke="var(--line-strong)"/></g>' +
          '<text x="78" y="35" class="w-ti w-fade" style="--d:.45s">power bi</text>' +
          '<rect class="w-ink w-blink" x="122" y="25" width="1.6" height="13" style="--d:.5s;--l:.6s"/>' +
          '<g class="w-pop"' + dl(0.25, 1.5) + '><rect class="w-at w-pulse" x="238" y="22" width="32" height="16" rx="4" style="--l:1.6s"/>' + txt(254, 33, "Ctrl K", "w-ta", "middle", ' style="font-size:7.5px"') + "</g>" +
          [["Power BI Readmission Dashboard", "w-at"], ["AI Readmission Risk Analyzer", ""], ["Ask my AI: \u201cpower bi\u201d", ""]].map(function (r, i) {
            return '<g class="w-slide"' + d(0.8 + i * 0.18) + '>' + (r[1] ? '<rect class="w-at" x="48" y="' + (56 + i * 24) + '" width="224" height="20" rx="6"/>' : "") +
              '<rect class="' + (i === 0 ? "w-ac" : "w-al") + '" x="56" y="' + (61 + i * 24) + '" width="10" height="10" rx="3"/>' + txt(74, 70 + i * 24, r[0], i === 0 ? "w-ti" : "", "", ' style="font-size:9px"') + "</g>";
          }).join(""))
      },
      {
        title: "Live from GitHub",
        text: "A \u201cShipping lately\u201d strip pulls my most recently updated repos and their latest commits from the public GitHub API, so the page updates itself whenever I push code.",
        pass: "",
        svg: svg("Four repository cards fill in from GitHub, with a pulsing live dot",
          '<g class="w-pop"' + d(0.1) + '><circle class="w-grn w-pulse" cx="16" cy="18" r="4" style="--l:.8s"/>' + txt(26, 21, "SHIPPING LATELY \u00b7 LIVE FROM GITHUB", "", "", ' style="font-size:8px;letter-spacing:.04em"') + "</g>" +
          [["Portfolio site", "#E5C33A", "12 min ago"], ["Ask my AI", "#3572A5", "1 hour ago"], ["NBA Stats Scraper", "#3572A5", "2 days ago"], ["Readmission Risk", "#3572A5", "2 weeks ago"]].map(function (c, i) {
            var x = 10 + (i % 2) * 154, y = 32 + Math.floor(i / 2) * 52;
            return '<g class="w-slide"' + d(0.35 + i * 0.15) + '><rect class="w-sf" x="' + x + '" y="' + y + '" width="146" height="44" rx="8"/>' +
              txt(x + 10, y + 15, c[0], "w-ti", "", ' style="font-size:9.5px;font-weight:600"') + lines(x + 10, y + 21, [110], 0, "w-ln") +
              '<circle cx="' + (x + 13) + '" cy="' + (y + 35) + '" r="3" style="fill:' + c[1] + '"/>' + txt(x + 21, y + 38, c[2], "", "", ' style="font-size:8px"') + "</g>";
          }).join("") +
          '')
      },
      {
        title: "Light and dark with a ripple",
        text: "The theme switch uses a View Transition: the new theme ripples out from the toggle. Every visit starts in light mode.",
        pass: "",
        svg: svg("A dark circle ripples out across a page from the theme toggle",
          '<defs><clipPath id="wkPage"><rect x="60" y="12" width="200" height="116" rx="10"/></clipPath></defs>' +
          '<rect class="w-sf" x="60" y="12" width="200" height="116" rx="10"/>' +
          '<g clip-path="url(#wkPage)"><circle cx="236" cy="30" r="10" style="fill:#1A1F2E"><animate attributeName="r" values="0;240;240;0" keyTimes="0;0.4;0.75;1" dur="4s" repeatCount="indefinite"/></circle></g>' +
          lines(76, 52, [120, 96, 140, 80], 14, "w-al") +
          '<circle cx="236" cy="30" r="9" class="w-ac"/>')
      },
      {
        title: "Shipped with no build step",
        text: "Plain HTML, CSS and JavaScript, no framework. A GitHub Actions workflow publishes every push to GitHub Pages in about a minute.",
        pass: "",
        svg: svg("Files go through a GitHub Actions gear and are published to the web",
          ["HTML", "CSS", "JS"].map(function (s, i) {
            return '<g class="w-pop"' + d(0.1 + i * 0.15) + '><rect class="w-sf" x="10" y="' + (16 + i * 38) + '" width="70" height="30" rx="8"/>' + txt(45, 35 + i * 38, s, "w-tb", "middle") + "</g>";
          }).join("") +
          '<path class="w-dash w-march" d="M82 70 H122"/>' +
          '<g class="w-pop"' + d(0.6) + '><g class="w-spin" style="--l:.8s"><path class="w-ink" d="M160 44 l5 0 l2 7 l6 3 l6 -4 l4 4 l-4 6 l3 6 l7 2 l0 5 l0 0 l-7 2 l-3 6 l4 6 l-4 4 l-6 -4 l-6 3 l-2 7 l-5 0 l-2 -7 l-6 -3 l-6 4 l-4 -4 l4 -6 l-3 -6 l-7 -2 l0 -5 l7 -2 l3 -6 l-4 -6 l4 -4 l6 4 l6 -3 z"/><circle cx="162.5" cy="70" r="8" style="fill:var(--sky-tint)"/></g></g>' +
          txt(162, 124, "GitHub Actions", "", "middle") +
          '<path class="w-dash w-march" d="M204 70 H232"/>' +
          '<g class="w-pop"' + d(1.0) + '><circle class="w-at" cx="272" cy="70" r="36"/><ellipse cx="272" cy="70" rx="16" ry="36" fill="none" stroke="var(--accent)" stroke-width="1.4"/>' +
          '<path d="M236 70 H308 M242 52 H302 M242 88 H302" stroke="var(--accent)" stroke-width="1.4"/></g>' +
          txt(272, 124, "GitHub Pages", "", "middle"))
      }
    ]
  };

  window.WALKTHROUGHS = W;
})();
