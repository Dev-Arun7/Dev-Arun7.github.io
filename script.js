/* ============================================================
   Arun Balakrishnan — Portfolio Interactivity (Zero Dependencies)
   ============================================================ */

(() => {
  const data = window.PORTFOLIO_DATA;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  // ---------- Copy Email ----------
  async function copyEmail(email) {
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied: ${email}`);
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = email;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
      showToast(`Copied: ${email}`);
    }
  }

  $$(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", () => copyEmail(btn.dataset.email || data.email));
  });

  // ---------- Theme Toggle ----------
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("arun-portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("arun-portfolio-theme", next);
    showToast(`Theme: ${next}`);
  }
  $("#themeToggle")?.addEventListener("click", toggleTheme);

  // ---------- Mobile Menu ----------
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  menuToggle?.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    mobileNav.hidden = expanded;
  });
  $$("#mobileNav a").forEach((a) => {
    a.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    });
  });

  // ---------- Live arun.py Cascade & Active-Line Trace ----------
  const codeLines = $$("#editorBody .code-line");
  codeLines.forEach((line, idx) => {
    line.style.animationDelay = `${0.05 + idx * 0.06}s`;
  });

  const traceEl = $("#traceHighlight");
  if (traceEl && codeLines.length && !reducedMotion) {
    const traceOrder = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11]; // skips blank line 6
    let ti = 0;
    const moveTrace = () => {
      const target = codeLines[traceOrder[ti]];
      if (target) {
        traceEl.style.height = `${target.offsetHeight}px`;
        traceEl.style.transform = `translateY(${target.offsetTop - 24}px)`;
      }
      ti = (ti + 1) % traceOrder.length;
    };
    setTimeout(() => {
      moveTrace();
      setInterval(moveTrace, 900);
    }, 1400);
  }

  // ---------- Typewriter Rotating Quotes (line 12) ----------
  const quoteEl = $("#typedQuote");
  if (quoteEl && data.quotes?.length && !reducedMotion) {
    let qi = 0;
    let charIdx = 0;
    let deleting = false;
    const quotes = data.quotes.map((q) => `"${q}"`);

    const tickQuote = () => {
      const current = quotes[qi];
      if (!deleting) {
        charIdx += 1;
        quoteEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          return setTimeout(tickQuote, 2200);
        }
        return setTimeout(tickQuote, 36);
      } else {
        charIdx -= 1;
        quoteEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          qi = (qi + 1) % quotes.length;
          return setTimeout(tickQuote, 260);
        }
        return setTimeout(tickQuote, 18);
      }
    };

    quoteEl.textContent = "";
    setTimeout(tickQuote, 900);
  }

  // ---------- Vector Braille Dots Spinner + Shuffled 187 Thinking Words + Timer ----------
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const brailleMasks = [0x0B, 0x19, 0x39, 0x38, 0x3C, 0x34, 0x26, 0x27, 0x07, 0x0F]; // ⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏
  const spinnerCircles = $$("#brailleSpinner circle");
  let frameIdx = 0;
  function renderBraille() {
    const mask = brailleMasks[frameIdx];
    spinnerCircles.forEach((c) => {
      const bit = Number(c.dataset.bit);
      c.classList.toggle("on", (mask & bit) !== 0);
    });
    frameIdx = (frameIdx + 1) % brailleMasks.length;
  }
  renderBraille();
  if (!reducedMotion) {
    setInterval(renderBraille, 90);
  }

  const thinkingWordEl = $("#thinkingWord");
  const thinkingShuffleBtn = $("#thinkingShuffle");
  const shuffledWords = shuffle(data.thinkingWords || ["Thinking"]);
  let wordIdx = 0;

  function showThinkingWord(index) {
    if (!thinkingWordEl) return;
    wordIdx = index % shuffledWords.length;
    thinkingWordEl.style.opacity = "0";
    setTimeout(() => {
      thinkingWordEl.textContent = `${shuffledWords[wordIdx]}…`;
      thinkingWordEl.style.opacity = "1";
    }, reducedMotion ? 0 : 140);
  }

  let wordTimer = null;
  function startWordTimer() {
    clearInterval(wordTimer);
    if (!reducedMotion) {
      wordTimer = setInterval(() => showThinkingWord(wordIdx + 1), 2400);
    }
  }

  if (thinkingWordEl) {
    thinkingWordEl.textContent = `${shuffledWords[0]}…`;
    startWordTimer();
  }

  thinkingShuffleBtn?.addEventListener("click", () => {
    showThinkingWord(wordIdx + 1);
    startWordTimer();
    thinkingShuffleBtn.classList.remove("pulse");
    void thinkingShuffleBtn.offsetWidth;
    thinkingShuffleBtn.classList.add("pulse");
  });

  const timerEl = $("#thinkingTimer");
  let elapsed = 0;
  if (timerEl && !reducedMotion) {
    setInterval(() => {
      elapsed += 1;
      const m = String(Math.floor(elapsed / 60)).padStart(2, "0");
      const s = String(elapsed % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${s}`;
    }, 1000);
  }

  // ---------- Render Projects & Filters ----------
  const projectsGrid = $("#projectsGrid");
  const filtersEl = $("#projectFilters");
  const categories = ["All", ...new Set(data.projects.map((p) => p.category))];
  let activeCat = "All";

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = categories
      .map(
        (cat) => `
        <button type="button" role="tab" aria-selected="${cat === activeCat}"
          class="filter-btn ${cat === activeCat ? "active" : ""}" data-cat="${cat}">
          ${cat}
        </button>`
      )
      .join("");

    $$(".filter-btn", filtersEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat;
        renderFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    if (!projectsGrid) return;
    const list = activeCat === "All"
      ? data.projects
      : data.projects.filter((p) => p.category === activeCat);

    projectsGrid.innerHTML = list
      .map(
        (p) => `
        <article class="project-card">
          <div class="project-top">
            <span class="project-cat">${p.category}</span>
            <span class="project-status">${p.status}</span>
          </div>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-summary">${p.summary}</p>
          <div class="tag-row">
            ${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
          </div>
          <div class="project-links">
            <a class="project-link" href="${p.repoUrl}" target="_blank" rel="noreferrer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5a11.5 11.5 0 0 0-3.63 22.41c.57.1.78-.25.78-.55v-2.15c-3.19.69-3.86-1.36-3.86-1.36-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.73-1.53-2.55-.29-5.23-1.27-5.23-5.67 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.66.41.36.78 1.06.78 2.13v3.16c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .5z"></path>
              </svg>
              GitHub ↗
            </a>
            ${
              p.demoUrl
                ? `<a class="project-link" href="${p.demoUrl}" target="_blank" rel="noreferrer">Live Demo ↗</a>`
                : `<span class="project-link muted">Demo slot</span>`
            }
          </div>
        </article>`
      )
      .join("");
  }

  renderFilters();
  renderProjects();

  // ---------- Interactive Agentic AI Flow ----------
  const trackEl = $("#pipelineTrack");
  const detailEl = $("#pipelineDetail");
  let activeStageId = data.pipelineStages[0]?.id;

  function renderPipeline() {
    if (!trackEl || !detailEl) return;
    trackEl.innerHTML = data.pipelineStages
      .map(
        (s, i) => `
        <button type="button" role="tab" aria-selected="${s.id === activeStageId}"
          class="stage-node ${s.id === activeStageId ? "active" : ""}" data-stage="${s.id}">
          <span class="stage-title">${s.title}</span>
          <span class="stage-sub">${s.sub}</span>
        </button>
        ${i < data.pipelineStages.length - 1 ? '<span class="stage-connector" aria-hidden="true"></span>' : ""}`
      )
      .join("");

    const active = data.pipelineStages.find((s) => s.id === activeStageId) || data.pipelineStages[0];
    detailEl.innerHTML = `
      <div class="pipeline-detail-top">
        <span class="project-cat">${active.sub}</span>
        <h3 class="pipeline-detail-title">${active.title}</h3>
      </div>
      <p class="pipeline-detail-desc">${active.description}</p>
      <div class="tag-row" style="margin-bottom:0">
        ${active.tools.map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>
    `;

    $$(".stage-node", trackEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeStageId = btn.dataset.stage;
        renderPipeline();
      });
    });
  }

  renderPipeline();

  // ---------- Render Capabilities ----------
  const iconMap = {
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"></rect><path d="M12 4v4M9 14h.01M15 14h.01"></path>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>',
    plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"></path>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
    server: '<rect x="2" y="3" width="20" height="7" rx="2"></rect><rect x="2" y="14" width="20" height="7" rx="2"></rect><path d="M6 6.5h.01M6 17.5h.01"></path>'
  };

  const capGrid = $("#capabilitiesGrid");
  if (capGrid) {
    capGrid.innerHTML = data.capabilities
      .map(
        (c) => `
        <div class="cap-card reveal">
          <div class="cap-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              ${iconMap[c.icon] || iconMap.bot}
            </svg>
          </div>
          <h3 class="cap-title">${c.title}</h3>
          <p class="cap-body">${c.body}</p>
        </div>`
      )
      .join("");
  }

  // ---------- Render Stack ----------
  const stackGrid = $("#stackGrid");
  if (stackGrid) {
    stackGrid.innerHTML = data.stack
      .map(
        (s) => `
        <div class="stack-card reveal">
          <h3 class="stack-group">${s.group}</h3>
          <div class="stack-chips">
            ${s.items.map((item) => `<span class="stack-chip">${item}</span>`).join("")}
          </div>
        </div>`
      )
      .join("");
  }

  // ---------- Render Timeline ----------
  const timelineEl = $("#timeline");
  if (timelineEl) {
    timelineEl.innerHTML = data.timeline
      .map(
        (t) => `
        <article class="timeline-item reveal">
          <div class="timeline-period">${t.period}</div>
          <h3 class="timeline-role">${t.role}</h3>
          <p class="timeline-detail">${t.detail}</p>
        </article>`
      )
      .join("");
  }

  // ---------- Scroll Reveal + Active Nav ----------
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  const navLinks = $$(".nav-links a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const updateTopNav = () => {
      if (window.scrollY < 260) {
        navLinks.forEach((a) => a.classList.remove("active"));
      }
    };
    const navIo = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) {
          navLinks.forEach((a) => a.classList.remove("active"));
          return;
        }
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const id = `#${e.target.id}`;
            navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => navIo.observe(s));
    window.addEventListener("scroll", updateTopNav, { passive: true });
    updateTopNav();
  }

  // ---------- Ctrl+K / ⌘K Command Palette ----------
  const cmdBackdrop = $("#cmdBackdrop");
  const cmdInput = $("#cmdInput");
  const cmdList = $("#cmdList");
  const commands = [
    { label: "Go to Top", hint: "#top", run: () => location.assign("#top") },
    { label: "Go to Projects", hint: "#projects", run: () => location.assign("#projects") },
    { label: "Go to Agentic AI Flow", hint: "#flow", run: () => location.assign("#flow") },
    { label: "Go to What I Build", hint: "#capabilities", run: () => location.assign("#capabilities") },
    { label: "Go to Stack & Tooling", hint: "#stack", run: () => location.assign("#stack") },
    { label: "Go to Journey", hint: "#journey", run: () => location.assign("#journey") },
    { label: "Go to Contact", hint: "#contact", run: () => location.assign("#contact") },
    { label: "Surprise Me! (Random game or activity)", hint: "✦", run: () => window.openSurprise?.() },
    { label: "Play: Firewall Breakout", hint: "game", run: () => window.openSurprise?.("breakout") },
    { label: "Play: Mouse Accuracy Trainer", hint: "game", run: () => window.openSurprise?.("aim") },
    { label: "Next thinking word", hint: "shuffle", run: () => { const nextIdx = (wordIdx + 1) % shuffledWords.length; showThinkingWord(nextIdx); showToast(`Thinking: ${shuffledWords[nextIdx]}…`); } },
    { label: "Copy Email", hint: data.email, run: () => copyEmail(data.email) },
    { label: "Toggle Light / Dark Theme", hint: "theme", run: toggleTheme },
    { label: "Open GitHub Profile", hint: "external", run: () => window.open("https://github.com/Dev-Arun7", "_blank", "noreferrer") },
    { label: "Open LinkedIn", hint: "external", run: () => window.open("https://linkedin.com/in/dev-arun7", "_blank", "noreferrer") },
    { label: "Open LeetCode", hint: "external", run: () => window.open("https://leetcode.com/u/arun_balakrishnan/", "_blank", "noreferrer") }
  ];

  let filteredCmds = commands.slice();
  let selectedIdx = 0;

  function renderCmdList() {
    if (!cmdList) return;
    if (!filteredCmds.length) {
      cmdList.innerHTML = `<div class="cmd-empty">No matching commands.</div>`;
      return;
    }
    cmdList.innerHTML = filteredCmds
      .map(
        (c, i) => `
        <button type="button" role="option" aria-selected="${i === selectedIdx}"
          class="cmd-item ${i === selectedIdx ? "selected" : ""}" data-idx="${i}">
          <span>${c.label}</span>
          <span class="cmd-hint">${c.hint}</span>
        </button>`
      )
      .join("");

    $$(".cmd-item", cmdList).forEach((btn) => {
      btn.addEventListener("click", () => {
        const cmd = filteredCmds[Number(btn.dataset.idx)];
        closeCmd();
        cmd?.run();
      });
    });
  }

  function openCmd() {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = false;
    cmdInput.value = "";
    filteredCmds = commands.slice();
    selectedIdx = 0;
    renderCmdList();
    setTimeout(() => cmdInput.focus(), 10);
  }

  function closeCmd() {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = true;
  }

  $("#openCmd")?.addEventListener("click", openCmd);
  cmdBackdrop?.addEventListener("click", (e) => {
    if (e.target === cmdBackdrop) closeCmd();
  });

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.trim().toLowerCase();
    filteredCmds = commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
    selectedIdx = 0;
    renderCmdList();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdBackdrop?.hidden ? openCmd() : closeCmd();
      return;
    }
    if (!cmdBackdrop || cmdBackdrop.hidden) return;
    if (e.key === "Escape") {
      closeCmd();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredCmds.length) {
        selectedIdx = (selectedIdx + 1) % filteredCmds.length;
        renderCmdList();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredCmds.length) {
        selectedIdx = (selectedIdx - 1 + filteredCmds.length) % filteredCmds.length;
        renderCmdList();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = filteredCmds[selectedIdx];
      closeCmd();
      cmd?.run();
    }
  });

  // ---------- Soft Trailing Cursor Glow (Option B) + Global Proximity Card Glow ----------
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
  if (hasFinePointer && !reducedMotion) {
    const spotSelector = ".project-card, .cap-card, .stack-card, .timeline-item, .contact-card, .pipeline-shell";
    const bgOrb = $(".bg-cursor-glow");
    let targetX = -9999;
    let targetY = -9999;
    let leadX = -9999;
    let leadY = -9999;
    let initialized = false;
    let active = false;
    let orbRaf = null;

    const updateCardGlow = (gx, gy) => {
      const cards = document.querySelectorAll(spotSelector);
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${gx - r.left}px`);
        card.style.setProperty("--my", `${gy - r.top}px`);
      }
    };

    const tickOrb = () => {
      orbRaf = null;
      const prevX = leadX;
      const prevY = leadY;
      leadX += (targetX - leadX) * 0.16;
      leadY += (targetY - leadY) * 0.16;
      const vx = leadX - prevX;
      const vy = leadY - prevY;
      const speed = Math.hypot(vx, vy);

      if (bgOrb) {
        const angle = speed > 0.05 ? Math.atan2(vy, vx) * (180 / Math.PI) : 0;
        // Mild organic sway capped at 1.28x (never turns into a long oval)
        const scaleX = Math.min(1.28, 1 + speed * 0.025);
        const scaleY = Math.max(0.84, 1 / Math.sqrt(scaleX));
        bgOrb.style.transform = `translate3d(${leadX.toFixed(1)}px, ${leadY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      }

      updateCardGlow(leadX, leadY);

      if (active && (Math.hypot(targetX - leadX, targetY - leadY) > 0.3 || speed > 0.08)) {
        orbRaf = requestAnimationFrame(tickOrb);
      }
    };

    const ensureLoop = () => {
      if (!orbRaf) orbRaf = requestAnimationFrame(tickOrb);
    };

    document.addEventListener("pointermove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!initialized) {
        leadX = targetX;
        leadY = targetY;
        initialized = true;
      }
      active = true;
      root.style.setProperty("--glow-on", "1");
      ensureLoop();
    });

    document.addEventListener("pointerleave", () => {
      active = false;
      root.style.setProperty("--glow-on", "0");
    });

    window.addEventListener("scroll", () => {
      if (initialized) updateCardGlow(leadX, leadY);
    }, { passive: true });
  }

  // ---------- Micro-3D Tilt on arun.py (#5) ----------
  const editorCard = $(".editor-card");
  if (editorCard && hasFinePointer && !reducedMotion) {
    editorCard.addEventListener("pointermove", (e) => {
      const r = editorCard.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      editorCard.style.transform = `rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 4.5).toFixed(2)}deg)`;
    });
    editorCard.addEventListener("pointerleave", () => {
      editorCard.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  // ---------- Magnetic Hovering Sparkles Backdrop ----------
  const sparkleCanvas = $("#sparkleCanvas");
  if (sparkleCanvas && !reducedMotion) {
    const sCtx = sparkleCanvas.getContext("2d");
    const palette = ["#5eead4", "#38bdf8", "#818cf8"];
    let sw = 0;
    let sh = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, lastX: null, lastY: null, active: false };

    const initSparkles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = window.innerWidth;
      sh = window.innerHeight;
      sparkleCanvas.width = sw * dpr;
      sparkleCanvas.height = sh * dpr;
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(81, Math.min(175, Math.round((sw * sh) / 11680)));
      particles = Array.from({ length: count }, (_, i) => {
        const hx = Math.random() * sw;
        const hy = Math.random() * sh;
        return {
          x: hx,
          y: hy,
          hx,
          hy,
          vx: 0,
          vy: 0,
          r: 0.7 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.0005 + Math.random() * 0.0006,
          driftAmp: 10 + Math.random() * 14,
          alpha: 0.34 + Math.random() * 0.44,
          color: palette[i % palette.length]
        };
      });
    };

    initSparkles();
    let resizeRaf = null;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(initSparkles);
    });

    window.addEventListener("pointermove", (e) => {
      if (mouse.lastX !== null) {
        mouse.vx = Math.max(-18, Math.min(18, e.clientX - mouse.lastX));
        mouse.vy = Math.max(-18, Math.min(18, e.clientY - mouse.lastY));
      }
      mouse.lastX = e.clientX;
      mouse.lastY = e.clientY;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    });

    window.addEventListener("pointerleave", () => {
      mouse.active = false;
      mouse.lastX = null;
      mouse.lastY = null;
    });

    const tickSparkles = (t) => {
      sCtx.clearRect(0, 0, sw, sh);
      const isLight = root.getAttribute("data-theme") === "light";
      const alphaMult = isLight ? 0.62 : 1;

      mouse.vx *= 0.9;
      mouse.vy *= 0.9;

      for (const p of particles) {
        // Calm figure-8 hover around home anchor (no constant upward rising)
        const targetX = p.hx + Math.cos(t * p.driftSpeed + p.phase) * p.driftAmp;
        const targetY = p.hy + Math.sin(t * p.driftSpeed * 1.15 + p.phase) * p.driftAmp;

        p.vx += (targetX - p.x) * 0.009;
        p.vy += (targetY - p.y) * 0.009;

        // Magnetic pull + velocity follow (strength 5 from approved preview)
        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          const radius = 180;
          if (dist < radius && dist > 1) {
            const pull = Math.pow(1 - dist / radius, 1.35);
            const dir = dist > 30 ? 1 : -0.3;
            p.vx += (dx / dist) * pull * 0.44 * dir + mouse.vx * pull * 0.08;
            p.vy += (dy / dist) * pull * 0.44 * dir + mouse.vy * pull * 0.08;
          }
        }

        p.vx *= 0.9;
        p.vy *= 0.9;
        p.x += p.vx;
        p.y += p.vy;

        const twinkle = 0.62 + 0.38 * Math.sin(t * 0.0025 + p.phase);
        sCtx.save();
        sCtx.globalAlpha = p.alpha * twinkle * alphaMult;
        sCtx.fillStyle = p.color;
        sCtx.shadowColor = p.color;
        sCtx.shadowBlur = p.r * 4.5;
        sCtx.beginPath();
        sCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();
      }

      requestAnimationFrame(tickSparkles);
    };

    requestAnimationFrame(tickSparkles);
  }

  // ---------- Surprise ✦ Alternating Cue (every 5s: Slide Wipe ↔ 1D Twinkle + Float) ----------
  const surpriseBtns = [$("#openSurprise"), $("#openSurpriseMobile")].filter(Boolean);
  if (surpriseBtns.length && !reducedMotion) {
    const twinkleColors = ["#5eead4", "#f0f6fc", "#38bdf8", "#818cf8", "#99f6e4"];
    const starSpots = [
      [-8, 6, 13, -12, -14],
      [14, -4, 11, -6, -18],
      [40, -6, 14, 4, -20],
      [68, -4, 12, 10, -16],
      [88, 8, 13, 14, -10],
      [72, 22, 10, 12, 14],
      [36, 22, 12, -2, 16],
      [4, 20, 11, -12, 12]
    ];

    const playWipe = () => {
      surpriseBtns.forEach((btn) => {
        const wipe = btn.querySelector(".surprise-wipe");
        if (!wipe) return;
        wipe.classList.remove("do-wipe");
        void wipe.offsetWidth;
        wipe.classList.add("do-wipe");
      });
    };

    const playTwinkleFloat = () => {
      surpriseBtns.forEach((btn) => {
        if (!btn.offsetParent) return; // skip hidden mobile/desktop button
        starSpots.forEach(([x, y, size, dx, dy], i) => {
          const el = document.createElement("span");
          el.className = "surprise-twinkle-star";
          el.textContent = "✦";
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
          el.style.fontSize = `${size}px`;
          const col = twinkleColors[i % twinkleColors.length];
          el.style.color = col;
          el.style.filter = `drop-shadow(0 0 8px ${col})`;
          btn.appendChild(el);
          const anim = el.animate([
            { transform: "translate(0, 0) scale(0) rotate(0deg)", opacity: 0 },
            { transform: `translate(${dx * 0.4}px, ${dy * 0.4}px) scale(1.25) rotate(28deg)`, opacity: 1, offset: 0.42 },
            { transform: `translate(${dx}px, ${dy}px) scale(0) rotate(60deg)`, opacity: 0 }
          ], { duration: 1020, delay: i * 55, easing: "ease-in-out" });
          anim.onfinish = () => el.remove();
        });
      });
    };

    let showWipeNext = true;
    setInterval(() => {
      if (document.hidden) return;
      if (showWipeNext) playWipe();
      else playTwinkleFloat();
      showWipeNext = !showWipeNext;
    }, 5000);
  }

  // ---------- Dynamic Year ----------
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
