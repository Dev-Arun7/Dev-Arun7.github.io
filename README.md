# Arun Balakrishnan — Portfolio Website

A fast, zero-build static portfolio matching the dark IDE/terminal identity of [Dev-Arun7](https://github.com/Dev-Arun7).

## What's included
- **Hero + live `arun.py` IDE card** — crisp HTML/CSS syntax highlighting, active-line trace, typewriter quotes, vector **Braille Dots** spinner, all **187 thinking words** shuffled randomly on every load, and a live `MM:SS` timer.
- **Filterable Projects** (`All`, `AI Agents`, `RAG & MCP`, `Automation`, `Backend`).
- **Interactive Agentic AI Flow** — click any pipeline stage (`LLMs → Prompts → RAG → LangGraph → MCP → Agents → Evals`) to inspect patterns and tools.
- **What I Build**, **Stack & Tooling**, **Journey timeline**, and **Contact** with 1-click email copy.
- **`Ctrl+K` / `⌘K` Command Palette** + dark/light theme toggle.

## Customize
Edit [`data.js`](./data.js) to update:
- `projects` — plug in your exact GitHub repository URLs, live demo URLs, and metrics (currently labeled as template slots).
- `thinkingWords` / `quotes` — add or tweak words and quotes anytime.
- `timeline`, `capabilities`, `stack`, and `pipelineStages`.

## Local preview
Open `index.html` directly, or run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy (free)
- **GitHub Pages:** push to a repo named `dev-arun7.github.io` and enable Pages from branch `main`.
- **Cloudflare Pages / Vercel:** connect the repo with no build command and output directory `/`.
