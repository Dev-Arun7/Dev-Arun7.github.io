# Arun Balakrishnan — Portfolio Website

A fast, zero-build static portfolio matching the dark IDE / terminal identity of [Dev-Arun7](https://github.com/Dev-Arun7) — featuring live code animations, magnetic sparkles, proximity cursor glow, and a hidden arcade modal.

<p align="center">
  <img src="./assets/hero-demo.gif" alt="Portfolio Hero with live arun.py, Braille spinner, magnetic sparkles, and glowing Surprise buttons" width="100%" />
</p>

## Visual Highlights

### Global Proximity Glow & Interactive AI Flow
A soft trailing orb glides behind the cursor while a crisp `1.5px` teal-to-indigo border and inner spotlight span across neighboring cards — paired with an interactive **Agentic AI Flow** (`LLMs → Prompts → RAG → LangGraph → MCP → Agents → Evals`).

<p align="center">
  <img src="./assets/glow-flow-demo.gif" alt="Global proximity card glow across Projects and interactive Agentic AI pipeline stages" width="100%" />
</p>

### Surprise ✦ — Hidden Arcade & Activities
Accessible from the navbar, hero button, floating Soft Halo pill, or `Ctrl+K` palette. Launches instant-start mini-games and interactive tools in a fixed-size IDE modal with a pauseable **`i`** guide, blurred Game Over overlay, `localStorage` best scores, and an ambient-shift **`↻ Another`** hint to cycle through more activities.

<p align="center">
  <img src="./assets/games-demo.gif" alt="Glimpse of Surprise arcade games including Breakout, Snake, Drift, Pong, Aim Trainer, Meteor, and Typing Test" width="95%" />
</p>

## What's Included
- **Hero + live `arun.py` IDE card** — crisp HTML/CSS syntax highlighting, active-line trace, typewriter quotes, vector **Braille Dots** spinner, all **187 thinking words** shuffled randomly on every load, and a live `MM:SS` timer.
- **Dynamic atmosphere** — magnetic hovering sparkles, soft trailing background orb, global proximity surface + border glow across cards, and micro-3D tilt on `arun.py`.
- **Filterable Projects** (`All`, `AI Agents`, `RAG & MCP`, `Automation`, `Backend`).
- **Interactive Agentic AI Flow** — click any pipeline stage to inspect patterns, safeguards, and tools.
- **What I Build**, **Stack & Tooling**, **Journey timeline**, and **Contact** with 1-click email copy.
- **Surprise ✦ modal** — shuffle-bag mini-games and interactive tools (Breakout, Token Catch, Bug Defense, Snake, Typing Test, Reaction Timer, Aim Trainer, Pong, Stack, Drift, Meteor, Runner, and more).
- **`Ctrl+K` / `⌘K` Command Palette** + dark/light theme toggle, respecting `prefers-reduced-motion`.

## Customize
Edit [`data.js`](./data.js) to update:
- `projects` — plug in your GitHub repository URLs, live demo URLs, and metrics (currently labeled as template slots).
- `thinkingWords` / `quotes` — add or tweak words and quotes anytime.
- `timeline`, `capabilities`, `stack`, and `pipelineStages`.

## Local Preview
Open `index.html` directly, or run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy (free)
- **GitHub Pages:** push to `Dev-Arun7/portfolio` and enable Pages from branch `main` (`https://dev-arun7.github.io/portfolio`).
- **Cloudflare Pages / Vercel:** connect the repo with no build command and output directory `/`.
