# Harshil Patel · Portfolio

**▶ [harshilmayurpatel.github.io](https://harshilmayurpatel.github.io/)**

My personal site, built as a data pipeline you scroll through: **Ingest → Process → Build → Stack → Deploy**. Plain HTML, CSS and JavaScript, with no framework, build step or dependencies.

[![Portfolio home page](projects/img/portfolio/home-dark.webp)](https://harshilmayurpatel.github.io/)

## Highlights
- **Ask my AI:** a chat on every page that answers questions about my background. It is a RAG service I built and host separately: [ask-my-ai](https://github.com/harshilmayurpatel/ask-my-ai).
- **Voice control:** the mic button understands commands like "dark mode", "show projects" or "open Sokoban". Sentences it doesn't recognize are sent to the AI, which maps them to a site action.
- **All projects page** ([/projects](https://harshilmayurpatel.github.io/projects/)): search, filters and a case study for each project, with deep links like `#sokoban`.
- **Animated previews:** each project plays a short intro animation, keeps one element looping, and replays on hover. Loops pause when off-screen and respect "reduce motion".
- **Command palette (Ctrl+K / Cmd+K):** search any section, project or paper, run actions like switching the theme or downloading the resume, or send a question straight to Ask my AI.
- **Live from GitHub:** a "Shipping lately" strip shows my most recently updated repos and their latest commits, fetched from the public GitHub API and cached for 30 minutes.
- **Research:** my ICERI2025 paper with an in-page PDF preview and download.
- **Listen mode:** the About section and every case study can be read aloud, with each word highlighted as it is spoken (Web Speech API, no server).
- **UI sounds:** soft clicks, a whoosh on the theme switch and a chime on "Surprise me", generated with the Web Audio API. On by default, quiet, and muted with one click.
- **Light and dark themes** with a ripple transition. Every visit starts in light mode.
- **Fast and accessible:** semantic HTML, keyboard support, visible focus styles and WebP images.

## Structure
```
index.html                 Home: the pipeline sections
projects/
  index.html               All projects page
  data.js                  Project list and case studies (single source of truth)
  projects.js, .css        Filters, cards, previews and the case-study panel
assets/
  css/styles.css           Site styles, themes and animations
  js/app.js                Navigation, theme, scroll rail and voice commands
  js/askai.js              Ask my AI chat panel (streams from the API)
  js/palette.js            Command palette (Ctrl+K)
  js/ghlive.js             Live GitHub activity strip
  js/sound.js              UI sounds (Web Audio) and the speaker toggle
  js/listen.js             Listen mode: read aloud with word highlighting
  js/celebrate.js          The ✨ greeting card with local weather
  resume/                  Resume PDF
.github/workflows/static.yml   Deploys to GitHub Pages on every push
```

## Run locally
Serve the folder with any static server:
```bash
python -m http.server 8765
```
Then open http://localhost:8765. The Ask my AI button needs the [API](https://github.com/harshilmayurpatel/ask-my-ai) running, either locally or on Render.

## Add a project
Add one object to [`projects/data.js`](projects/data.js). Screenshots go in `projects/img/<slug>/`.
