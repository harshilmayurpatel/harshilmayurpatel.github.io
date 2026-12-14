/* =========================================================
   All projects: the single source of truth for /projects/.
   To add a project, add one object here. Screenshots go in
   projects/img/<slug>/ and are listed in `shots` (optional).
   ========================================================= */
window.PROJECTS = [
  {
    slug: "ask-my-ai",
    title: "Ask my AI",
    tagline: "A RAG assistant on this site that answers recruiters' questions about me, and lets the voice mic understand free-form sentences.",
    category: "ai",
    tags: ["LangChain", "FAISS", "FastAPI", "GPT-OSS", "Docker", "RAG"],
    badges: ["new", "featured"],
    preview: "chat",
    links: {
      code: "https://github.com/harshilmayurpatel/ask-my-ai"
    },
    stats: [["24/24", "retrieval checks"], ["2", "AI endpoints"], ["$0", "to run"]],
    caseStudy: {
      problem: "Recruiters skim a portfolio in under a minute and leave with questions the page doesn't answer. Separately, the site's voice mic only understood exact keyword commands.",
      built: "A retrieval-augmented generation (RAG) service with two endpoints: /chat streams grounded answers about my background, and /intent maps spoken sentences like \"can you make it darker\" to site actions.",
      how: [
        "My resume and project notes are curated into Markdown, split one chunk per section, embedded locally with FastEmbed (bge-small) and indexed in FAISS.",
        "Each question retrieves the top 4 chunks; GPT-OSS 120B on Groq answers only from them and says \"I don't know\" otherwise.",
        "Answers stream word by word over Server-Sent Events from a FastAPI app packaged in Docker and hosted on Render.",
        "Safeguards: CORS limited to this site, per-visitor rate limits, length caps, a prompt-injection guard, and an offline fallback that returns the best-matching facts."
      ],
      results: [
        "24 of 24 retrieval test questions find the right section of my notes.",
        "The intent model can only choose from a fixed list of site actions, validated on the server.",
        "Runs entirely on free tiers: local embeddings, Groq's free API, and Render's free web service."
      ],
      role: "Solo project: knowledge base, retrieval pipeline, API, evaluation, Docker deployment and the chat UI on this site."
    },
    shots: []
  },
  {
    slug: "readmission-risk",
    title: "AI Readmission Risk Analyzer",
    tagline: "Predicts which hospital patients will be readmitted within 30 days by reading their clinical notes alongside EHR data, with SHAP explanations, a Streamlit app and a Power BI report.",
    category: "ai",
    tags: ["Python", "NLP", "scikit-learn", "XGBoost", "SHAP", "Streamlit", "Power BI"],
    badges: ["new", "featured", "live"],
    preview: "clinic",
    links: {
      demo: "https://readmission-risk-analyzer.streamlit.app/",
      code: "https://github.com/harshilmayurpatel/readmission-risk-analyzer"
    },
    stats: [["0.78", "AUC-ROC"], ["+4.4 pts", "AUC from notes"], ["3,000", "synthetic patients"]],
    caseStudy: {
      problem: "Hospitals are penalized when patients come back within 30 days, and much of the warning sign (poor support at home, no follow-up, unstable at discharge) is written in free-text clinical notes, not in structured fields.",
      built: "A working implementation of my Pace University paper: structured EHR data plus NLP on discharge notes, three supervised models, SHAP explanations, and a 6-page Streamlit dashboard with a per-patient risk simulator. A flat export feeds a Power BI report with a drillthrough page for each patient.",
      how: [
        "Generated a MIMIC-style synthetic cohort of 3,000 admissions (real MIMIC needs PhysioNet credentialing), with notes whose content is correlated with the outcome.",
        "Turned notes into features with TF-IDF and a Word2Vec embedding (it upgrades to ClinicalBERT automatically when Hugging Face is reachable), plus six rule-based NLP risk flags such as low social support or no follow-up arranged.",
        "Compared Logistic Regression, Random Forest and XGBoost on structured-only vs. structured + note features, with an 80/20 split and cross-validation.",
        "Explained every prediction with SHAP and shipped an interpretable Logistic Regression in the dashboard, which shows each patient's record, risk gauge, drivers and their note as a handwritten page."
      ],
      results: [
        "Adding note features raised AUC-ROC from 0.733 to 0.777 and recall to 72.9%, the metric that matters most clinically.",
        "Risk bands separate patients well: 39% of high-risk patients were readmitted vs. 4% of low-risk.",
        "Patients with no NLP warning flags were readmitted 3% of the time, vs. 50–67% with five or six flags.",
        "All data is synthetic, so the numbers show the method works, not clinical performance."
      ],
      role: "Solo project: research paper, data generation, NLP pipeline, models, explainability, Streamlit dashboard and Power BI export."
    },
    shots: []
  },
  {
    slug: "powerbi-readmission",
    title: "Power BI Readmission Dashboard",
    tagline: "A 4-page Power BI report on 3,000 hospital patients, from overall readmission trends down to a drillthrough page with any single patient's full record and risk.",
    category: "data",
    tags: ["Power BI", "DAX", "Power Query", "Drillthrough", "Python"],
    badges: ["new", "wip"],
    preview: "dash",
    links: {
      code: "https://github.com/harshilmayurpatel/readmission-risk-analyzer/tree/main/powerbi"
    },
    stats: [["4", "report pages"], ["3,000", "synthetic patients"], ["39", "columns per patient"]],
    caseStudy: {
      problem: "A risk model is only useful if people can explore its results: which diagnoses and patients are high risk, whether the model can be trusted, and what an individual patient's record looks like.",
      built: "The reporting side of my AI Readmission Risk Analyzer. A Python script exports one flat CSV (one row per patient), and a Power BI report turns it into four pages: Overview, Risk analysis, a searchable Patient list, and a drillthrough Patient detail page. It's in progress: the data and report design are done, and I'm building it in Power BI Desktop now.",
      how: [
        "Exported profile, hospital stay, vitals, labs, medications, the six NLP note flags, predicted risk and actual outcome into one CSV, so the model is simple to load and refresh.",
        "Power Query sets the column types; DAX measures calculate readmission rate, average predicted risk and high-risk counts with CALCULATE.",
        "Cross-filtering slicers by diagnosis, age group and insurance; conditional formatting colours risk green, amber or red to match the Streamlit app.",
        "One drillthrough template page serves all 3,000 patients: right-click a patient to see their profile, risk gauge, vitals and labs against normal ranges, NLP flags and the full clinical note."
      ],
      results: [
        "Designed to show the model works: 39% of high-risk patients were readmitted vs. 4% of low-risk.",
        "And that the NLP adds value: patients with no warning flags in their notes were readmitted 3% of the time vs. 50–67% with five or six.",
        "Together with the Streamlit app it forms one system: the app scores patients, Power BI reports on them.",
        "Screenshots and the .pbix file are coming once the build is finished. All data is synthetic."
      ],
      role: "Solo project: data export, data model, DAX measures and report design."
    },
    shots: []
  },
  {
    slug: "nba-analysis",
    title: "NBA Data Scraping & Statistical Analysis",
    tagline: "An automated pipeline that scrapes real-time NBA statistics and turns them into 18+ visualizations of performance trends.",
    category: "data",
    tags: ["Python", "BeautifulSoup", "Pandas", "Matplotlib", "Seaborn", "Streamlit"],
    badges: ["featured", "live"],
    preview: "hoop",
    links: {
      demo: "https://data-scrapping-aonbno2rm9z9adkfkvaxwy.streamlit.app/",
      code: "https://github.com/harshilmayurpatel/nba-stats-scraper"
    },
    stats: [["18+", "visualizations"], ["80%", "less redundancy"], ["<30s", "runtime"]],
    caseStudy: {
      problem: "Season statistics are spread across web pages, and pulling them by hand for analysis is slow and repetitive.",
      built: "A Python scraper built collaboratively with Requests and BeautifulSoup that extracts real-time NBA data, plus an analysis layer and a Streamlit app to explore it.",
      how: [
        "Requests and BeautifulSoup fetch and parse the stats tables into structured records.",
        "Pandas cleans and reshapes the data for analysis.",
        "Matplotlib and Seaborn produce 18+ visualizations of performance trends and statistical insights.",
        "The steps are modular, so each stage can be rerun or reused on its own."
      ],
      results: [
        "Modular automation cut redundancy by over 80%.",
        "The full pipeline runs in under 30 seconds.",
        "The work is part of a paper published in the ICERI2025 Proceedings: \"Building Data Pipelines Using Python: A Hands-On Journey in Web Scraping, Analysis, and Visualization\"."
      ],
      role: "Collaborative project: scraping pipeline, data processing and visualizations."
    },
    shots: []
  },
  {
    slug: "ev-market",
    title: "Electric Vehicle Market Analysis",
    tagline: "An interactive Tableau dashboard on 150K+ EV registrations: growth by model year, state-level maps, top makers and BEV vs. PHEV mix.",
    category: "data",
    tags: ["Tableau", "Excel", "Data Cleaning", "KPIs"],
    badges: ["featured", "live"],
    preview: "ev",
    links: {
      demo: "https://public.tableau.com/app/profile/harshil.patel1403/viz/ElectricVehicleDataAnalysis_17743671212720/Dashboard1",
      code: "https://github.com/harshilmayurpatel/Electric-Vehicle-Data-Analysis"
    },
    stats: [["150K+", "EV records"], ["77.6%", "battery electric"], ["52.7%", "Tesla share"]],
    caseStudy: {
      problem: "150,000+ EV registration records are hard to read as raw tables: growth, market leaders and the BEV vs. PHEV split don't stand out.",
      built: "An interactive Tableau dashboard that tracks EV adoption across the U.S. over time and by state.",
      how: [
        "Cleaned the registration data in Excel: kept model years 2010 onward, removed missing electric-range values and standardized BEV and PHEV labels.",
        "Built KPI tiles for headline numbers, a growth-over-time trend, and state-level adoption maps.",
        "Compared battery electric (BEV) and plug-in hybrid (PHEV) distribution side by side.",
        "Added filters so viewers can drill into a state or a vehicle type."
      ],
      results: [
        "Registrations climb from under 1,000 for model year 2011 to a peak of 37,100 for 2023.",
        "Battery electric vehicles are 77.6% of the fleet, and Tesla alone is 52.7%, more than the next nine makers combined.",
        "Average electric range is 67.8 miles; 41.8% of vehicles qualify for clean-fuel (CAFV) incentives.",
        "Published on Tableau Public for anyone to explore."
      ],
      role: "Solo project: data cleaning, dashboard design and storytelling."
    },
    shots: []
  },
  {
    slug: "sokoban",
    title: "AI Puzzle Solver: Sokoban",
    tagline: "A retro Sokoban game with a built-in solver. Watch A*, BFS or DFS solve the level, or ask for a hint.",
    category: "web",
    tags: ["JavaScript", "A*", "BFS", "DFS", "Search Algorithms", "Web Workers"],
    badges: ["featured", "live"],
    preview: "path",
    links: {
      demo: "https://harshilmayurpatel.github.io/Sokoban-AI-Solver/",
      code: "https://github.com/harshilmayurpatel/Sokoban-AI-Solver"
    },
    stats: [["3", "search algorithms"], ["12", "levels, all verified solvable"]],
    caseStudy: {
      problem: "Sokoban puzzles explode combinatorially: a few boxes create thousands of reachable states, and one wrong push can make a level unsolvable.",
      built: "A browser Sokoban game with an AI solver that powers a hint button and a watch-the-AI-solve mode.",
      how: [
        "Each node in the search graph is a push state: the crate positions plus the area the player can reach, so walking moves collapse into one node.",
        "A* (the default) finds short solutions while exploring few states; Breadth-First Search finds the fewest pushes; Depth-First Search finds a valid path fast.",
        "Deadlock pruning skips states where a box can never reach a goal, such as a box pushed into a corner.",
        "The solver runs in a Web Worker, so the game never freezes; the hint button runs it from the current position and shows the next push."
      ],
      results: [
        "Playable in the browser on desktop and mobile.",
        "Shows how search strategy changes speed and path length on the same puzzle: A* solves the hardest level in 18 pushes after exploring about 700 states."
      ],
      role: "Solo project: game, level design, solver and hint system."
    },
    shots: [
      { src: "img/sokoban/title.webp", w: 768, h: 630, alt: "Sokoban title screen: pixel-art logo, AI puzzle solver subtitle and Press Start button", caption: "Title screen of the browser game" }
    ]
  },
  {
    slug: "travel-buddy",
    title: "Travel Buddy",
    tagline: "An Android app that helps tourists navigate, calculate distances and plan routes in real time.",
    category: "mobile",
    tags: ["Android Studio", "Java", "Google Maps API"],
    badges: [],
    preview: "route",
    links: {},
    stats: [],
    caseStudy: {
      problem: "Tourists in a new city juggle several apps to find places, judge distances and plan a route.",
      built: "An Android app that brings navigation, distance calculation and real-time route information into one simple interface.",
      how: [
        "Built in Android Studio with Java.",
        "Integrated the Google Maps API for location tracking and dynamic travel planning.",
        "Kept the interface simple, with efficient data handling for smooth use on the go."
      ],
      results: [
        "Visitors can see where they are, how far a place is, and how to get there in one app."
      ],
      role: "App design and development."
    },
    shots: []
  },
  {
    slug: "vr-games",
    title: "VR Game Development",
    tagline: "Immersive multiplayer VR games, Spaceship Shooting and Tennis, with physics-based interaction and AI opponents.",
    category: "mobile",
    tags: ["Unity3D", "C#", "Blender", "VR"],
    badges: [],
    preview: "vr",
    links: {},
    stats: [["2", "multiplayer games"]],
    caseStudy: {
      problem: "VR games have to feel physically real and stay smooth: dropped frames break immersion and can cause motion sickness.",
      built: "Two multiplayer VR games, Spaceship Shooting and Tennis, built in Unity3D with C# and assets modeled in Blender.",
      how: [
        "Realistic physics-based interactions for hits, throws and collisions.",
        "AI-driven opponents for single-player matches.",
        "Optimized rendering performance and frame rates for a smoother VR experience."
      ],
      results: [
        "Two complete multiplayer games with physics and AI opponents."
      ],
      role: "Game development: gameplay, physics, opponent AI and performance tuning."
    },
    shots: []
  },
  {
    slug: "portfolio",
    title: "This portfolio",
    tagline: "A hand-built site that tells my career as a data pipeline, with an AI assistant, voice navigation, Ctrl+K search and live GitHub activity.",
    category: "web",
    tags: ["HTML", "CSS", "JavaScript", "Web Speech API", "Web Audio API", "View Transitions", "GitHub API"],
    badges: ["live"],
    preview: "pipeline",
    links: {
      demo: "../",
      code: "https://github.com/harshilmayurpatel/harshilmayurpatel.github.io"
    },
    stats: [["0", "frameworks"], ["5", "pipeline stages"]],
    caseStudy: {
      problem: "Most portfolios look the same. I wanted one that shows how I think about data while staying fast, minimal and accessible.",
      built: "A static site in plain HTML, CSS and JavaScript, organized as a pipeline: Ingest, Process, Build, Stack, Deploy.",
      how: [
        "A scroll-synced side rail fills each stage's ring as you read.",
        "Dark mode switches with a double-ripple View Transition from the toggle.",
        "Voice navigation with the Web Speech API, backed by the Ask my AI intent model for free-form sentences.",
        "A command palette (Ctrl+K) searches every section, project and paper, runs site actions, and sends anything else to Ask my AI.",
        "Listen mode reads the About section and any case study aloud, highlighting each word as it's spoken (Web Speech API).",
        "Quiet UI sounds made in the browser with the Web Audio API: on by default, one click to mute.",
        "A \"Shipping lately\" strip shows my latest GitHub commits live from the GitHub API, cached for 30 minutes.",
        "A research section previews my ICERI2025 paper in an in-page PDF reader.",
        "A Dynamic Island shows status, plus haptics on phones and a weather greeting in \"Surprise me\"."
      ],
      results: [
        "No framework and no build step, deployed on GitHub Pages.",
        "Respects reduced motion, works with the keyboard, and adapts to phones."
      ],
      role: "Solo project: design and development."
    },
    shots: [
      { src: "img/portfolio/home-dark.webp", w: 1200, h: 750, alt: "Portfolio home page in dark mode with the pipeline rail, name, photo and assistant buttons", caption: "Home page in dark mode" }
    ]
  }
];

window.PROJECT_CATEGORIES = [
  ["all", "All"],
  ["ai", "AI & ML"],
  ["data", "Data & Analytics"],
  ["web", "Web & Games"],
  ["mobile", "Mobile & VR"]
];
