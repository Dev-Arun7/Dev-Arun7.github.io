/* ============================================================
   Arun Balakrishnan — Surprise ✦ Box (9 Instant Activities)
   Zero dependencies · Shuffle-bag picker · localStorage best scores
   ============================================================ */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const store = {
    get(k, fallback = 0) {
      try {
        const v = localStorage.getItem(`arun-surprise-${k}`);
        return v === null ? fallback : Number(v);
      } catch {
        return fallback;
      }
    },
    set(k, v) {
      try { localStorage.setItem(`arun-surprise-${k}`, String(v)); } catch {}
    }
  };

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let cleanupFn = null;
  let isPaused = false;
  let pauseHook = null;
  function setCleanup(fn) { cleanupFn = fn; }
  function setPauseHook(fn) { pauseHook = fn; }
  function runCleanup() {
    isPaused = false;
    pauseHook = null;
    if (cleanupFn) {
      try { cleanupFn(); } catch {}
      cleanupFn = null;
    }
  }

  // Reusable blurred Game Over overlay helper
  function showGameOver(ov, title, scoreLine, onRestart) {
    ov.innerHTML = `
      <div class="sp-ov-title mono sp-red">${title}</div>
      <div class="sp-ov-sub mono">${scoreLine}</div>
      <div class="sp-ov-actions">
        <button type="button" class="btn btn-primary btn-sm sp-restart-btn">Restart</button>
        <button type="button" class="btn btn-secondary btn-sm sp-next-btn">Next game →</button>
      </div>`;
    ov.hidden = false;
    ov.style.display = "flex";
    const btn = ov.querySelector(".sp-restart-btn");
    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      onRestart();
    });
    const nextBtn = ov.querySelector(".sp-next-btn");
    nextBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      openSurprise();
    });
  }

  function hideOverlay(ov) {
    ov.hidden = true;
    ov.style.display = "none";
  }

  // =========================================================================
  // 1. FIREWALL BREAKOUT (starts instantly · window mouse · blur restart)
  // =========================================================================
  function mountBreakout(host) {
    const best0 = store.get("breakout-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>cleared: <strong id="brkSc" class="c-teal tabular">0</strong></span>
          <span>lives: <strong id="brkLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="brkBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="brkCanvas" width="540" height="360" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="brkOv" hidden></div>
      </div>`;

    const c = $("#brkCanvas", host), ctx = c.getContext("2d");
    const ov = $("#brkOv", host), scEl = $("#brkSc", host), lvEl = $("#brkLv", host), bestEl = $("#brkBest", host);
    const labels = ["500", "404", "CORS", "BUG"];
    const colors = ["#ff7b72", "#818cf8", "#38bdf8", "#5eead4"];
    let run = false, padX = 224, padW = 92, ball = {}, bricks = [], score = 0, lives = 3, best = best0, raf = null;
    const keys = { l: false, r: false };

    function makeBricks() {
      bricks = [];
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 8; col++) {
          bricks.push({ x: 16 + col * 64, y: 28 + r * 28, w: 58, h: 21, label: labels[r], color: colors[r], alive: true });
        }
      }
    }

    function start() {
      cancelAnimationFrame(raf);
      run = true; score = 0; lives = 3; padX = (c.width - padW) / 2;
      ball = { x: c.width / 2, y: c.height - 52, vx: 3.3 * (Math.random() < 0.5 ? 1 : -1), vy: -3.9, r: 6.5 };
      makeBricks();
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; hideOverlay(ov);
      raf = requestAnimationFrame(tick);
    }

    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }
      if (keys.r) padX = Math.min(c.width - padW, padX + 7.5);
      ball.x += ball.vx; ball.y += ball.vy;
      if (ball.x < ball.r || ball.x > c.width - ball.r) ball.vx *= -1;
      if (ball.y < ball.r) ball.vy *= -1;

      const py = c.height - 26;
      if (ball.y + ball.r >= py && ball.y - ball.r <= py + 10 && ball.x >= padX - 4 && ball.x <= padX + padW + 4 && ball.vy > 0) {
        ball.vx = ((ball.x - (padX + padW / 2)) / (padW / 2)) * 5.0;
        ball.vy = -Math.abs(ball.vy);
      }
      if (ball.y > c.height + 12) {
        lives--; lvEl.textContent = "♥".repeat(Math.max(0, lives));
        if (lives <= 0) {
          run = false;
          showGameOver(ov, "Game Over", `cleared: ${score}`, start);
          return;
        }
        ball = { x: padX + padW / 2, y: c.height - 52, vx: 3.3 * (Math.random() < 0.5 ? 1 : -1), vy: -3.9, r: 6.5 };
      }

      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      let alive = 0;
      for (const b of bricks) {
        if (!b.alive) continue;
        alive++;
        if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
          b.alive = false; ball.vy *= -1; score++;
          scEl.textContent = String(score);
          if (score > best) { best = score; bestEl.textContent = String(best); store.set("breakout-best", best); }
          continue;
        }
        ctx.fillStyle = "#161b22"; ctx.strokeStyle = b.color; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.color; ctx.font = "11px monospace"; ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 14);
      }
      if (!alive) { makeBricks(); ball.vy *= 1.07; }

      const g = ctx.createLinearGradient(padX, 0, padX + padW, 0);
      g.addColorStop(0, "#5eead4"); g.addColorStop(1, "#818cf8");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(padX, py, padW, 10, 5); ctx.fill();

      ctx.save(); ctx.fillStyle = "#f0f6fc"; ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      raf = requestAnimationFrame(tick);
    }

    const onMove = (e) => {
      const r = c.getBoundingClientRect();
      if (!r.width) return;
      const x = (e.clientX - r.left) * (c.width / r.width);
      padX = Math.max(0, Math.min(c.width - padW, x - padW / 2));
    };
    const onDown = (e) => {
      if (e.key === "ArrowLeft") keys.l = true;
      if (e.key === "ArrowRight") keys.r = true;
      if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    const onUp = (e) => { if (e.key === "ArrowLeft") keys.l = false; if (e.key === "ArrowRight") keys.r = false; };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    start();
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 2. TOKEN CATCH / DODGE BUGS (starts instantly · window mouse · blur restart)
  // =========================================================================
  function mountCatch(host) {
    const best0 = store.get("catch-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>tokens: <strong id="ctSc" class="c-teal tabular">0</strong></span>
          <span>lives: <strong id="ctLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="ctBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="ctCanvas" width="540" height="360" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="ctOv" hidden></div>
      </div>`;

    const c = $("#ctCanvas", host), ctx = c.getContext("2d");
    const ov = $("#ctOv", host), scEl = $("#ctSc", host), lvEl = $("#ctLv", host), bestEl = $("#ctBest", host);
    let run = false, padX = 228, padW = 84, items = [], score = 0, lives = 3, best = best0, sp = 0, raf = null;
    const keys = { l: false, r: false };

    function start() {
      cancelAnimationFrame(raf);
      run = true; padX = (c.width - padW) / 2; items = []; score = 0; lives = 3; sp = 0;
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; hideOverlay(ov);
      raf = requestAnimationFrame(tick);
    }
    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }
      if (keys.l) padX = Math.max(0, padX - 7);
      if (keys.r) padX = Math.min(c.width - padW, padX + 7);
      if (++sp >= Math.max(16, 34 - Math.floor(score / 4))) {
        sp = 0;
        const bug = Math.random() < Math.min(0.42, 0.24 + score * 0.008);
        items.push({ x: 22 + Math.random() * (c.width - 44), y: -12, vy: 2.5 + Math.random() * 1.4 + score * 0.04, bug, r: bug ? 9.5 : 8.5 });
      }
      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      const py = c.height - 26;
      const g = ctx.createLinearGradient(padX, 0, padX + padW, 0);
      g.addColorStop(0, "#5eead4"); g.addColorStop(1, "#818cf8");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(padX, py, padW, 10, 5); ctx.fill();

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i]; it.y += it.vy;
        ctx.save();
        ctx.fillStyle = it.bug ? "#ff7b72" : "#5eead4";
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
        ctx.beginPath();
        if (it.bug) {
          ctx.moveTo(it.x, it.y - it.r); ctx.lineTo(it.x + it.r, it.y);
          ctx.lineTo(it.x, it.y + it.r); ctx.lineTo(it.x - it.r, it.y); ctx.closePath();
        } else {
          ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
        }
        ctx.fill(); ctx.restore();

        if (it.y + it.r >= py && it.y - it.r <= py + 10 && it.x >= padX - 6 && it.x <= padX + padW + 6) {
          items.splice(i, 1);
          if (it.bug) {
            lives--; lvEl.textContent = "♥".repeat(Math.max(0, lives));
            if (lives <= 0) {
              run = false;
              showGameOver(ov, "Caught a bug!", `tokens: ${score}`, start);
              return;
            }
          } else {
            score++; scEl.textContent = String(score);
            if (score > best) { best = score; bestEl.textContent = String(best); store.set("catch-best", best); }
          }
          continue;
        }
        if (it.y > c.height + 16) items.splice(i, 1);
      }
      raf = requestAnimationFrame(tick);
    }

    const onMove = (e) => {
      const r = c.getBoundingClientRect();
      if (!r.width) return;
      const x = (e.clientX - r.left) * (c.width / r.width);
      padX = Math.max(0, Math.min(c.width - padW, x - padW / 2));
    };
    const onDown = (e) => {
      if (e.key === "ArrowLeft") keys.l = true;
      if (e.key === "ArrowRight") keys.r = true;
      if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    const onUp = (e) => { if (e.key === "ArrowLeft") keys.l = false; if (e.key === "ArrowRight") keys.r = false; };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    start();
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 3. BUG DEFENSE (starts instantly · window mouse · blur restart)
  // =========================================================================
  function mountDefense(host) {
    const best0 = store.get("defense-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>fixed: <strong id="dfSc" class="c-teal tabular">0</strong></span>
          <span>lives: <strong id="dfLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="dfBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="dfCanvas" width="540" height="360" class="sp-canvas sp-crosshair"></canvas>
        <div class="sp-overlay" id="dfOv" hidden></div>
      </div>`;

    const c = $("#dfCanvas", host), ctx = c.getContext("2d");
    const ov = $("#dfOv", host), scEl = $("#dfSc", host), lvEl = $("#dfLv", host), bestEl = $("#dfBest", host);
    let run = false, ship = 270, bullets = [], bugs = [], score = 0, lives = 3, best = best0, fr = 0, raf = null;
    const keys = { l: false, r: false };

    function start() {
      cancelAnimationFrame(raf);
      run = true; ship = c.width / 2; bullets = []; bugs = []; score = 0; lives = 3; fr = 0;
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; hideOverlay(ov);
      raf = requestAnimationFrame(tick);
    }
    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }
      fr++;
      if (keys.l) ship = Math.max(18, ship - 6.5);
      if (keys.r) ship = Math.min(c.width - 18, ship + 6.5);
      if (fr % 12 === 0) bullets.push({ x: ship, y: c.height - 34 });
      if (fr % Math.max(20, 40 - Math.floor(score / 5)) === 0) {
        bugs.push({ x: 26 + Math.random() * (c.width - 52), y: -12, vy: 1.25 + Math.random() * 0.9 + score * 0.024 });
      }
      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);

      ctx.save(); ctx.fillStyle = "#5eead4"; ctx.shadowColor = "#5eead4"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(ship, c.height - 34); ctx.lineTo(ship + 13, c.height - 14); ctx.lineTo(ship - 13, c.height - 14); ctx.closePath();
      ctx.fill(); ctx.restore();

      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.y -= 7.8;
        ctx.fillStyle = "#38bdf8"; ctx.fillRect(b.x - 1.5, b.y, 3, 10);
        if (b.y < -12) bullets.splice(i, 1);
      }
      for (let i = bugs.length - 1; i >= 0; i--) {
        const g = bugs[i]; g.y += g.vy;
        ctx.save(); ctx.fillStyle = "#ff7b72"; ctx.shadowColor = "#ff7b72"; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.roundRect(g.x - 10, g.y - 8, 20, 16, 4); ctx.fill();
        ctx.fillStyle = "#0d1117"; ctx.fillRect(g.x - 5, g.y - 3, 3, 3); ctx.fillRect(g.x + 2, g.y - 3, 3, 3);
        ctx.restore();
        let hit = false;
        for (let j = bullets.length - 1; j >= 0; j--) {
          if (Math.hypot(bullets[j].x - g.x, bullets[j].y - g.y) < 14) {
            bullets.splice(j, 1); bugs.splice(i, 1); score++; hit = true;
            scEl.textContent = String(score);
            if (score > best) { best = score; bestEl.textContent = String(best); store.set("defense-best", best); }
            break;
          }
        }
        if (hit) continue;
        if (g.y > c.height - 10) {
          bugs.splice(i, 1); lives--; lvEl.textContent = "♥".repeat(Math.max(0, lives));
          if (lives <= 0) {
            run = false;
            showGameOver(ov, "Server Breached", `bugs fixed: ${score}`, start);
            return;
          }
        }
      }
      raf = requestAnimationFrame(tick);
    }

    const onMove = (e) => {
      const r = c.getBoundingClientRect();
      if (!r.width) return;
      const x = (e.clientX - r.left) * (c.width / r.width);
      ship = Math.max(18, Math.min(c.width - 18, x));
    };
    const onDown = (e) => {
      if (e.key === "ArrowLeft") keys.l = true;
      if (e.key === "ArrowRight") keys.r = true;
      if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    const onUp = (e) => { if (e.key === "ArrowLeft") keys.l = false; if (e.key === "ArrowRight") keys.r = false; };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    start();
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 4. TERMINAL SNAKE (starts instantly · wrap walls · bonus orb · ramping speed)
  // =========================================================================
  function mountSnake(host) {
    const best0 = store.get("snake-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>score: <strong id="snSc" class="c-teal tabular">0</strong></span>
          <span>best: <strong id="snBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="snCanvas" width="320" height="320" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="snOv" hidden></div>
      </div>
      <div class="sp-dpad">
        <button type="button" data-dir="left" class="btn btn-sm btn-secondary mono">←</button>
        <button type="button" data-dir="up" class="btn btn-sm btn-secondary mono">↑</button>
        <button type="button" data-dir="down" class="btn btn-sm btn-secondary mono">↓</button>
        <button type="button" data-dir="right" class="btn btn-sm btn-secondary mono">→</button>
      </div>`;

    const c = $("#snCanvas", host), ctx = c.getContext("2d");
    const ov = $("#snOv", host), scEl = $("#snSc", host), bestEl = $("#snBest", host);
    const CELL = 16, GRID = 20;
    let snake = [], dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 }, food = null, bonus = null;
    let score = 0, best = best0, run = false, stepTimer = null, eatenCount = 0;

    function randomFreeCell() {
      let cell;
      do {
        cell = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
      } while (
        snake.some((s) => s.x === cell.x && s.y === cell.y) ||
        (food && food.x === cell.x && food.y === cell.y) ||
        (bonus && bonus.x === cell.x && bonus.y === cell.y)
      );
      return cell;
    }

    function draw() {
      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = "rgba(48,54,61,0.32)";
      for (let i = 1; i < GRID; i++) {
        ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, c.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(c.width, i * CELL); ctx.stroke();
      }
      if (food) {
        ctx.save(); ctx.fillStyle = "#818cf8"; ctx.shadowColor = "#818cf8"; ctx.shadowBlur = 9;
        ctx.beginPath(); ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.3, 0, Math.PI * 2);
        ctx.fill(); ctx.restore();
      }
      if (bonus) {
        const pulse = 1 + 0.14 * Math.sin(performance.now() * 0.012);
        ctx.save();
        ctx.fillStyle = "#fbbf24"; ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(bonus.x * CELL + CELL / 2, bonus.y * CELL + CELL / 2, CELL * 0.44 * pulse, 0, Math.PI * 2);
        ctx.fill();
        const frac = Math.max(0, (bonus.expiresAt - performance.now()) / bonus.ttl);
        ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bonus.x * CELL + CELL / 2, bonus.y * CELL + CELL / 2, CELL * 0.62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
        ctx.restore();
      }
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? "#5eead4" : `rgba(94,234,212,${Math.max(0.35, 0.9 - i * 0.035)})`;
        ctx.beginPath(); ctx.roundRect(s.x * CELL + 1.5, s.y * CELL + 1.5, CELL - 3, CELL - 3, 4); ctx.fill();
      });
    }

    function scheduleNextStep() {
      const delay = Math.max(62, 135 - Math.floor(score * 2.2));
      stepTimer = setTimeout(step, delay);
    }

    function step() {
      if (!run) return;
      if (isPaused) { scheduleNextStep(); return; }
      dir = nextDir;
      const hx = (snake[0].x + dir.x + GRID) % GRID;
      const hy = (snake[0].y + dir.y + GRID) % GRID;
      const h = { x: hx, y: hy };

      if (snake.some((s) => s.x === h.x && s.y === h.y)) {
        run = false; clearTimeout(stepTimer);
        showGameOver(ov, "Bit your own tail!", `score: ${score}`, start);
        return;
      }

      if (bonus && performance.now() >= bonus.expiresAt) bonus = null;
      snake.unshift(h);
      let grew = false;
      if (food && h.x === food.x && h.y === food.y) {
        score += 1; eatenCount++; grew = true;
        food = randomFreeCell();
        if (!bonus && (eatenCount % 4 === 0 || Math.random() < 0.25)) {
          bonus = { ...randomFreeCell(), ttl: 5500, expiresAt: performance.now() + 5500 };
        }
      } else if (bonus && h.x === bonus.x && h.y === bonus.y) {
        score += 5; grew = true; bonus = null;
      }

      if (grew) {
        scEl.textContent = String(score);
        if (score > best) { best = score; bestEl.textContent = String(best); store.set("snake-best", best); }
      } else {
        snake.pop();
      }
      draw();
      scheduleNextStep();
    }

    function start() {
      clearTimeout(stepTimer);
      snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
      score = 0; eatenCount = 0; bonus = null; run = true;
      food = randomFreeCell();
      scEl.textContent = "0"; hideOverlay(ov);
      draw();
      scheduleNextStep();
    }

    function setDir(d) {
      if (!run) return;
      const m = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[d];
      if (m && (m.x !== -dir.x || m.y !== -dir.y)) nextDir = m;
    }

    const onKey = (e) => {
      if (e.key === "Enter" && !run) { e.preventDefault(); start(); return; }
      const m = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
      if (m[e.key]) { e.preventDefault(); setDir(m[e.key]); }
    };
    host.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => setDir(b.dataset.dir)));
    document.addEventListener("keydown", onKey);
    start();
    setCleanup(() => { run = false; clearTimeout(stepTimer); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // 5. TYPING TEST (Monkeytype style: single prompt, dim untyped, live WPM)
  // =========================================================================
  function mountTyping(host) {
    const phrases = [
      "build simple systems that scale cleanly and keep every function easy to read",
      "clean python code with clear names beats clever tricks every single day",
      "ground every agent response in real data and measure quality with simple evals",
      "if you find yourself doing the same boring task twice write a script for it",
      "small steady improvements ship faster than waiting for one huge perfect launch",
      "calm debugging starts with reading the error message carefully from top to bottom"
    ];
    let idx = Math.floor(Math.random() * phrases.length);
    const best0 = store.get("typing-best", 0);

    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>speed: <strong id="tyWpm" class="c-teal tabular">0 wpm</strong></span>
          <span>best: <strong id="tyBest" class="sp-indigo tabular">${best0} wpm</strong></span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="tyNext">New text</button>
      </div>
      <div class="sp-stage sp-fill sp-typing-stage" id="tyArea">
        <input id="tyInput" type="text" class="sp-mt-hidden" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Type the displayed text">
        <div id="tyPrompt" class="sp-mt-prompt mono"></div>
        <div class="sp-overlay" id="tyOv" hidden></div>
      </div>`;

    const areaEl = $("#tyArea", host), promptEl = $("#tyPrompt", host), inputEl = $("#tyInput", host), ov = $("#tyOv", host);
    const wpmEl = $("#tyWpm", host), bestEl = $("#tyBest", host);
    let startAt = null, done = false, liveInt = null, best = best0;

    function focusInput() { if (!done && !isPaused) inputEl.focus(); }

    function renderPrompt(val) {
      const target = phrases[idx];
      promptEl.innerHTML = [...target].map((ch, i) => {
        const safe = ch === " " ? " " : ch;
        if (i < val.length) return `<span class="${val[i] === ch ? "sp-ch-ok" : "sp-ch-bad"}">${safe}</span>`;
        if (i === val.length) return `<span class="sp-ch-cur">${safe}</span>`;
        return `<span class="sp-ch-dim">${safe}</span>`;
      }).join("");
    }

    function updateSpeed() {
      if (isPaused) return 0;
      const target = phrases[idx];
      const val = inputEl.value;
      let ok = 0;
      for (let i = 0; i < val.length; i++) if (val[i] === target[i]) ok++;
      if (!startAt) return 0;
      const secs = Math.max(0.25, (performance.now() - startAt) / 1000);
      const wpm = Math.round((ok / 5) / (secs / 60));
      wpmEl.textContent = `${wpm} wpm`;
      return wpm;
    }

    function reset(next = false) {
      clearInterval(liveInt);
      if (next) idx = (idx + 1) % phrases.length;
      inputEl.value = ""; inputEl.disabled = false;
      startAt = null; done = false;
      wpmEl.textContent = "0 wpm";
      hideOverlay(ov);
      renderPrompt("");
      setTimeout(focusInput, 30);
    }

    areaEl.addEventListener("click", focusInput);

    const onGlobalKey = (e) => {
      if (isPaused) return;
      if (done) {
        if (e.key === "Enter") { e.preventDefault(); reset(true); }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || document.activeElement === inputEl) return;
      if (e.key === "Backspace") {
        e.preventDefault(); focusInput();
        inputEl.value = inputEl.value.slice(0, -1);
        inputEl.dispatchEvent(new Event("input"));
      } else if (e.key === " " || /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault(); focusInput();
        inputEl.value += e.key.toLowerCase();
        inputEl.dispatchEvent(new Event("input"));
      }
    };
    document.addEventListener("keydown", onGlobalKey);

    inputEl.addEventListener("input", () => {
      if (done || isPaused) return;
      const cleaned = inputEl.value.toLowerCase().replace(/[^a-z ]/g, "").slice(0, phrases[idx].length);
      if (cleaned !== inputEl.value) inputEl.value = cleaned;

      if (!startAt && inputEl.value.length > 0) {
        startAt = performance.now();
        liveInt = setInterval(updateSpeed, 150);
      }
      renderPrompt(inputEl.value);
      const wpm = updateSpeed();
      if (inputEl.value === phrases[idx]) {
        done = true; clearInterval(liveInt); inputEl.disabled = true;
        if (wpm > best) { best = wpm; bestEl.textContent = `${best} wpm`; store.set("typing-best", best); }
        showGameOver(ov, `${wpm} wpm`, `best: ${best} wpm`, () => reset(true));
      }
    });

    $("#tyNext", host).addEventListener("click", () => reset(true));
    setPauseHook((p) => { if (!p) focusInput(); });
    reset(false);
    setCleanup(() => { clearInterval(liveInt); document.removeEventListener("keydown", onGlobalKey); });
  }

  // =========================================================================
  // 6. REACTION SPEED TEST (full game window · click anywhere to retry)
  // =========================================================================
  function mountReaction(host) {
    const best0 = store.get("reaction-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <span>best: <strong id="rxBest" class="sp-indigo tabular">${best0 ? `${best0} ms` : "—"}</strong></span>
      </div>
      <div class="sp-stage sp-fill">
        <button type="button" id="rxBox" class="sp-reaction-box wait">
          <span id="rxTitle" class="mono sp-rx-title">Wait…</span>
          <span id="rxSub" class="sp-rx-sub mono"></span>
        </button>
      </div>`;

    const box = $("#rxBox", host), tEl = $("#rxTitle", host), sEl = $("#rxSub", host), bEl = $("#rxBest", host);
    let state = "wait", timer = null, goAt = 0, best = best0;

    function start() {
      clearTimeout(timer);
      state = "wait";
      box.className = "sp-reaction-box wait";
      tEl.textContent = "Wait…";
      sEl.textContent = "";
      timer = setTimeout(() => {
        if (isPaused) return;
        state = "go"; goAt = performance.now();
        box.className = "sp-reaction-box go";
        tEl.textContent = "CLICK!";
        sEl.textContent = "";
      }, 1100 + Math.random() * 2300);
    }

    box.addEventListener("click", () => {
      if (isPaused) return;
      if (state === "wait") {
        clearTimeout(timer); state = "done";
        box.className = "sp-reaction-box bad";
        tEl.textContent = "Too soon!";
        sEl.textContent = "click anywhere to try again";
      } else if (state === "go") {
        const ms = Math.round(performance.now() - goAt);
        state = "done";
        if (!best || ms < best) { best = ms; bEl.textContent = `${ms} ms`; store.set("reaction-best", ms); }
        const rank = ms < 190 ? "Redis Cache" : ms < 260 ? "FastAPI" : ms < 350 ? "Django ORM" : "Cold Start";
        box.className = "sp-reaction-box result";
        tEl.textContent = `${ms} ms`;
        sEl.textContent = `${rank} · click anywhere to go again`;
      } else if (state === "done") {
        start();
      }
    });

    setPauseHook((p) => {
      if (p) {
        clearTimeout(timer);
      } else if (state === "wait") {
        start();
      }
    });
    const onKey = (e) => { if (e.key === "Enter" && state === "done" && !isPaused) { e.preventDefault(); start(); } };
    document.addEventListener("keydown", onKey);
    start();
    setCleanup(() => { clearTimeout(timer); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // 7. CHEERFUL ANIMATED SMILEY + BLUSH GREETING
  // =========================================================================
  function mountSmile(host) {
    const emojis = ["😊", "🥰", "😄", "🤩", "🥹", "🤗", "✨"];
    const cheers = [
      { emoji: "🥰", msg: (n) => `${n}, honestly? You're bringing dangerously good energy to this page.` },
      { emoji: "😊", msg: (n) => `Hey ${n}! Hope something small makes you blush and smile today.` },
      { emoji: "🤩", msg: (n) => `Okay ${n}, stop being this awesome — you're making the other visitors jealous.` },
      { emoji: "🥹", msg: (n) => `Quick reminder, ${n}: you're doing way better than you think you are.` },
      { emoji: "🤗", msg: (n) => `Sending one big virtual high-five and warm smile straight to ${n}!` },
      { emoji: "😄", msg: (n) => `Plot twist: the coolest person on the internet today is named ${n}.` }
    ];
    let ci = Math.floor(Math.random() * cheers.length);
    let ei = 0;

    host.innerHTML = `
      <form class="sp-smile-form" id="smForm">
        <input id="smInput" type="text" maxlength="32" placeholder="Enter your name…" class="sp-input mono">
        <button type="submit" class="btn btn-primary btn-sm">Continue →</button>
      </form>
      <div class="sp-smile-card sp-fill" id="smOut">
        <div class="sp-live-emoji is-wiggle" id="smEmoji">${emojis[0]}</div>
        <div class="sp-smile-msg" id="smMsg">Type your name above and press Continue.</div>
      </div>`;

    const input = $("#smInput", host), card = $("#smOut", host), emojiEl = $("#smEmoji", host), msgEl = $("#smMsg", host);
    let locked = false;
    const cycleInt = setInterval(() => {
      if (locked) return;
      ei = (ei + 1) % emojis.length;
      emojiEl.textContent = emojis[ei];
    }, 1100);

    $("#smForm", host).addEventListener("submit", (e) => {
      e.preventDefault();
      locked = true;
      const name = esc(input.value.trim() || "friend");
      const pick = cheers[ci++ % cheers.length];
      card.classList.remove("is-blush");
      void card.offsetWidth;
      card.classList.add("is-blush");
      emojiEl.textContent = pick.emoji;
      emojiEl.className = "sp-live-emoji is-pop-wiggle";
      msgEl.textContent = pick.msg(name);
    });

    setTimeout(() => input.focus(), 20);
    setCleanup(() => clearInterval(cycleInt));
  }

  // =========================================================================
  // 9. AIM / MOUSE ACCURACY TRAINER (starts instantly · blur restart)
  // =========================================================================
  function mountAimTrainer(host) {
    const best0 = store.get("aim-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>hits: <strong id="amSc" class="c-teal tabular">0</strong></span>
          <span>lives: <strong id="amLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="amBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="amCanvas" width="540" height="360" class="sp-canvas sp-crosshair"></canvas>
        <div class="sp-overlay" id="amOv" hidden></div>
      </div>`;

    const c = $("#amCanvas", host), ctx = c.getContext("2d");
    const ov = $("#amOv", host), scEl = $("#amSc", host), lvEl = $("#amLv", host), bestEl = $("#amBest", host);
    const palette = ["#5eead4", "#38bdf8", "#818cf8"];
    let run = false, targets = [], ripples = [], sparks = [], score = 0, lives = 3, best = best0, raf = null, spawnTimer = 0;

    function maxSimultaneous() { return Math.min(5, 1 + Math.floor(score / 6)); }
    function targetLife() { return Math.max(1500, 3200 - score * 45); }

    function spawnTarget() {
      const baseR = Math.max(17, 29 - Math.floor(score / 10));
      let x, y, tries = 0;
      do {
        x = baseR + 18 + Math.random() * (c.width - baseR * 2 - 36);
        y = baseR + 18 + Math.random() * (c.height - baseR * 2 - 36);
        tries++;
      } while (tries < 20 && targets.some((t) => Math.hypot(t.x - x, t.y - y) < t.baseR + baseR + 14));
      targets.push({ x, y, baseR, createdAt: performance.now(), ttl: targetLife(), phase: Math.random() * Math.PI * 2, color: palette[Math.floor(Math.random() * palette.length)] });
    }

    function burst(x, y, r, color) {
      ripples.push({ x, y, r: r * 0.7, maxR: r * 2.1, alpha: 0.9, color });
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const spd = 1.6 + Math.random() * 2.2;
        sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, r: 2 + Math.random() * 1.8, color });
      }
    }

    function start() {
      cancelAnimationFrame(raf);
      run = true; targets = []; ripples = []; sparks = []; score = 0; lives = 3; spawnTimer = 0;
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; hideOverlay(ov);
      spawnTarget();
      raf = requestAnimationFrame(tick);
    }

    function tick(now) {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }
      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);

      spawnTimer++;
      const spawnInterval = Math.max(26, 60 - score * 1.2);
      if (targets.length < maxSimultaneous() && (targets.length === 0 || spawnTimer >= spawnInterval)) {
        spawnTimer = 0;
        spawnTarget();
      }

      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        const left = 1 - (now - t.createdAt) / t.ttl;
        if (left <= 0) {
          targets.splice(i, 1);
          lives--; lvEl.textContent = "♥".repeat(Math.max(0, lives));
          if (lives <= 0) {
            run = false;
            showGameOver(ov, "Missed 3!", `hits: ${score}`, start);
            return;
          }
          continue;
        }
        const r = t.baseR * (1 + 0.1 * Math.sin(now * 0.008 + t.phase));
        ctx.save();
        ctx.strokeStyle = left < 0.3 ? "#ff7b72" : t.color;
        ctx.lineWidth = 2.2; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(t.x, t.y, r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();

        const grad = ctx.createRadialGradient(t.x - r * 0.28, t.y - r * 0.28, r * 0.1, t.x, t.y, r);
        grad.addColorStop(0, "rgba(240,246,252,0.45)");
        grad.addColorStop(0.55, `${t.color}40`);
        grad.addColorStop(1, `${t.color}bb`);
        ctx.fillStyle = grad; ctx.shadowColor = t.color; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f0f6fc"; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(t.x, t.y, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]; rp.r += (rp.maxR - rp.r) * 0.2; rp.alpha -= 0.05;
        if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = rp.alpha; ctx.strokeStyle = rp.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94; s.life -= 0.045;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = s.life; ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    }

    c.addEventListener("pointerdown", (e) => {
      if (!run) return;
      const r = c.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (c.width / r.width);
      const my = (e.clientY - r.top) * (c.height / r.height);
      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        if (Math.hypot(mx - t.x, my - t.y) <= t.baseR + 10) {
          targets.splice(i, 1);
          burst(t.x, t.y, t.baseR, t.color);
          score++; scEl.textContent = String(score);
          if (score > best) { best = score; bestEl.textContent = String(best); store.set("aim-best", best); }
          return;
        }
      }
      ripples.push({ x: mx, y: my, r: 4, maxR: 22, alpha: 0.45, color: "#ff7b72" });
    });

    const onKey = (e) => { if (e.key === "Enter" && !run) { e.preventDefault(); start(); } };
    document.addEventListener("keydown", onKey);
    start();
    setCleanup(() => { run = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // 9. NEON PONG vs. BOT (starts instantly · window mouse · pause supported)
  // =========================================================================
  function mountPong(host) {
    const best0 = store.get("pong-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>you: <strong id="pgYou" class="c-teal tabular">0</strong></span>
          <span>bot: <strong id="pgBot" class="sp-indigo tabular">0</strong></span>
          <span>best streak: <strong id="pgBest" class="sp-sky tabular">${best0}</strong></span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="pgReset">Reset</button>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="pgCanvas" width="540" height="360" class="sp-canvas"></canvas>
      </div>`;

    const c = $("#pgCanvas", host), ctx = c.getContext("2d");
    const youEl = $("#pgYou", host), botEl = $("#pgBot", host), bestEl = $("#pgBest", host);
    let you = 0, bot = 0, streak = 0, best = best0, pY = 146, bY = 146, pH = 68;
    let ball = {}, trail = [], raf = null, running = true;
    const keys = { u: false, d: false };

    function resetBall(dir = 1) {
      ball = { x: c.width / 2, y: c.height / 2, vx: 4.3 * dir, vy: (Math.random() - 0.5) * 4.6, r: 6.5 };
      trail = [];
    }

    function resetAll() {
      you = 0; bot = 0; streak = 0;
      youEl.textContent = "0"; botEl.textContent = "0";
      pY = (c.height - pH) / 2; bY = pY;
      resetBall(1);
    }

    function tick() {
      if (!running) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }

      if (keys.u) pY = Math.max(0, pY - 6.5);
      if (keys.d) pY = Math.min(c.height - pH, pY + 6.5);

      ball.x += ball.vx; ball.y += ball.vy;
      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 10) trail.shift();

      if (ball.y < ball.r || ball.y > c.height - ball.r) ball.vy *= -1;
      bY += ((ball.y - pH / 2) - bY) * 0.088;
      bY = Math.max(0, Math.min(c.height - pH, bY));

      if (ball.vx < 0 && ball.x - ball.r <= 26 && ball.x >= 10 && ball.y >= pY - 4 && ball.y <= pY + pH + 4) {
        ball.vx = Math.min(8, Math.abs(ball.vx) * 1.05);
        ball.vy = ((ball.y - (pY + pH / 2)) / (pH / 2)) * 5.4;
      }
      if (ball.vx > 0 && ball.x + ball.r >= c.width - 26 && ball.x <= c.width - 10 && ball.y >= bY - 4 && ball.y <= bY + pH + 4) {
        ball.vx = -Math.min(8, Math.abs(ball.vx) * 1.04);
        ball.vy = ((ball.y - (bY + pH / 2)) / (pH / 2)) * 4.9;
      }

      if (ball.x < -12) {
        bot++; streak = 0; botEl.textContent = String(bot); resetBall(1);
      } else if (ball.x > c.width + 12) {
        you++; streak++; youEl.textContent = String(you);
        if (streak > best) { best = streak; bestEl.textContent = String(best); store.set("pong-best", best); }
        resetBall(-1);
      }

      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.setLineDash([6, 8]); ctx.strokeStyle = "#30363d";
      ctx.beginPath(); ctx.moveTo(c.width / 2, 0); ctx.lineTo(c.width / 2, c.height); ctx.stroke();
      ctx.setLineDash([]);

      trail.forEach((t, i) => {
        ctx.fillStyle = `rgba(56, 189, 248, ${((i + 1) / trail.length) * 0.42})`;
        ctx.beginPath(); ctx.arc(t.x, t.y, 4 * ((i + 1) / trail.length) + 1, 0, Math.PI * 2); ctx.fill();
      });

      ctx.save();
      ctx.fillStyle = "#5eead4"; ctx.shadowColor = "#5eead4"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.roundRect(14, pY, 10, pH, 5); ctx.fill();
      ctx.fillStyle = "#818cf8"; ctx.shadowColor = "#818cf8";
      ctx.beginPath(); ctx.roundRect(c.width - 24, bY, 10, pH, 5); ctx.fill();
      ctx.fillStyle = "#f0f6fc"; ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      raf = requestAnimationFrame(tick);
    }

    const onMove = (e) => {
      const r = c.getBoundingClientRect();
      if (!r.height) return;
      pY = Math.max(0, Math.min(c.height - pH, (e.clientY - r.top) * (c.height / r.height) - pH / 2));
    };
    const onDown = (e) => { if (e.key === "ArrowUp") { e.preventDefault(); keys.u = true; } if (e.key === "ArrowDown") { e.preventDefault(); keys.d = true; } };
    const onUp = (e) => { if (e.key === "ArrowUp") keys.u = false; if (e.key === "ArrowDown") keys.d = false; };

    $("#pgReset", host).addEventListener("click", resetAll);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    resetBall(1);
    raf = requestAnimationFrame(tick);
    setCleanup(() => {
      running = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 10. STACK TOWER (starts instantly · click/Space drop · blur restart)
  // =========================================================================
  function mountStack(host) {
    const best0 = store.get("stack-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>height: <strong id="stSc" class="c-teal tabular">0</strong></span>
          <span>best: <strong id="stBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="stCanvas" width="540" height="360" class="sp-canvas sp-crosshair"></canvas>
        <div class="sp-overlay" id="stOv" hidden></div>
      </div>`;

    const c = $("#stCanvas", host), ctx = c.getContext("2d");
    const ov = $("#stOv", host), scEl = $("#stSc", host), bestEl = $("#stBest", host);
    const cols = ["#5eead4", "#38bdf8", "#818cf8", "#f472b6"];
    let blocks = [], cur = null, score = 0, best = best0, run = false, dir = 1, raf = null;

    function spawnCur() {
      const top = blocks[blocks.length - 1];
      cur = {
        x: 14,
        w: top.w,
        y: top.y - 24,
        c: cols[blocks.length % cols.length],
        spd: 3.1 + Math.min(4.6, score * 0.22)
      };
    }

    function start() {
      cancelAnimationFrame(raf);
      blocks = [{ x: 165, w: 210, y: 318, c: "#5eead4" }];
      score = 0; run = true; dir = 1;
      scEl.textContent = "0"; hideOverlay(ov);
      spawnCur();
      raf = requestAnimationFrame(tick);
    }

    function drop() {
      if (!run || isPaused || !cur) return;
      const top = blocks[blocks.length - 1];
      const left = Math.max(top.x, cur.x);
      const right = Math.min(top.x + top.w, cur.x + cur.w);
      const overlap = right - left;
      if (overlap <= 4) {
        run = false;
        showGameOver(ov, "Missed!", `height: ${score}`, start);
        return;
      }
      blocks.push({ x: left, w: overlap, y: cur.y, c: cur.c });
      score++; scEl.textContent = String(score);
      if (score > best) { best = score; bestEl.textContent = String(best); store.set("stack-best", best); }
      if (cur.y < 126) blocks.forEach((b) => { b.y += 24; });
      spawnCur();
    }

    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }

      cur.x += cur.spd * dir;
      if (cur.x + cur.w > c.width - 14) dir = -1;
      if (cur.x < 14) dir = 1;

      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      for (const b of blocks) {
        if (b.y > c.height + 30) continue;
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, 21, 4); ctx.fill();
      }
      ctx.save();
      ctx.fillStyle = cur.c; ctx.shadowColor = cur.c; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.roundRect(cur.x, cur.y, cur.w, 21, 4); ctx.fill();
      ctx.restore();

      raf = requestAnimationFrame(tick);
    }

    const onKey = (e) => {
      if (isPaused) return;
      if (e.code === "Space") { e.preventDefault(); if (run) drop(); }
      else if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    c.addEventListener("pointerdown", drop);
    document.addEventListener("keydown", onKey);
    start();
    setCleanup(() => { run = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // 11. SIMPLE NEON CAR RACING (drift.py · window mouse · pause · blur restart)
  // =========================================================================
  function mountDrift(host) {
    const best0 = store.get("drift-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>distance: <strong id="rcSc" class="c-teal tabular">0m</strong></span>
          <span>speed: <strong id="rcSpd" class="sp-sky tabular">1.0x</strong></span>
          <span>best: <strong id="rcBest" class="sp-indigo tabular">${best0}m</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="rcCanvas" width="540" height="360" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="rcOv" hidden></div>
      </div>`;

    const c = $("#rcCanvas", host), ctx = c.getContext("2d");
    const ov = $("#rcOv", host), scEl = $("#rcSc", host), spdEl = $("#rcSpd", host), bestEl = $("#rcBest", host);
    const roadX = 144, roadW = 252, laneW = 84;
    const lanes = [roadX + laneW * 0.5, roadX + laneW * 1.5, roadX + laneW * 2.5];
    let run = false, carX = lanes[1], enemies = [], dist = 0, best = best0, lineOff = 0, sp = 0, raf = null;
    const keys = { l: false, r: false };

    function drawCar(x, y, col) {
      ctx.save();
      ctx.fillStyle = "#161b22"; ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.shadowColor = col; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.roundRect(x - 17, y - 27, 34, 54, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.roundRect(x - 11, y - 13, 22, 13, 3); ctx.fill();
      ctx.beginPath(); ctx.roundRect(x - 10, y + 9, 20, 8, 2); ctx.fill();
      ctx.restore();
    }

    function start() {
      cancelAnimationFrame(raf);
      run = true; carX = lanes[1]; enemies = []; dist = 0; lineOff = 0; sp = 0;
      scEl.textContent = "0m"; spdEl.textContent = "1.0x"; hideOverlay(ov);
      raf = requestAnimationFrame(tick);
    }

    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }

      const spd = 4.0 + Math.min(5.5, dist / 380);
      dist += spd * 0.25;
      lineOff = (lineOff + spd * 1.45) % 48;

      if (keys.l) carX = Math.max(roadX + 22, carX - 6);
      if (keys.r) carX = Math.min(roadX + roadW - 22, carX + 6);

      sp++;
      if (sp >= Math.max(22, 50 - Math.floor(dist / 65))) {
        sp = 0;
        // Pick a lane that won't create an impossible 3-car horizontal wall
        const nearTop = enemies.filter((en) => en.y < 80).map((en) => en.lane);
        const free = [0, 1, 2].filter((l) => !nearTop.includes(l));
        if (free.length > 1) {
          const lane = free[Math.floor(Math.random() * free.length)];
          enemies.push({ lane, x: lanes[lane], y: -44, col: Math.random() < 0.5 ? "#ff7b72" : "#818cf8" });
        }
      }

      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#111827"; ctx.fillRect(roadX, 0, roadW, c.height);
      ctx.strokeStyle = "#30363d"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(roadX, 0); ctx.lineTo(roadX, c.height);
      ctx.moveTo(roadX + roadW, 0); ctx.lineTo(roadX + roadW, c.height);
      ctx.stroke();

      ctx.strokeStyle = "rgba(94, 234, 212, 0.35)"; ctx.lineWidth = 2;
      for (let lx = roadX + laneW; lx < roadX + roadW; lx += laneW) {
        for (let y = -48 + lineOff; y < c.height + 48; y += 48) {
          ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + 24); ctx.stroke();
        }
      }

      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i]; en.y += spd;
        drawCar(en.x, en.y, en.col);
        if (Math.abs(en.x - carX) < 30 && Math.abs(en.y - 290) < 48) {
          run = false;
          const dm = Math.floor(dist);
          showGameOver(ov, "Crashed!", `distance: ${dm}m`, start);
          return;
        }
        if (en.y > c.height + 56) enemies.splice(i, 1);
      }

      drawCar(carX, 290, "#5eead4");
      const dm = Math.floor(dist);
      scEl.textContent = `${dm}m`;
      spdEl.textContent = `${(spd / 4.0).toFixed(1)}x`;
      if (dm > best) { best = dm; bestEl.textContent = `${best}m`; store.set("drift-best", best); }

      raf = requestAnimationFrame(tick);
    }

    const onMove = (e) => {
      const r = c.getBoundingClientRect();
      if (!r.width) return;
      const x = (e.clientX - r.left) * (c.width / r.width);
      carX = Math.max(roadX + 22, Math.min(roadX + roadW - 22, x));
    };
    const onDown = (e) => {
      if (e.key === "ArrowLeft") keys.l = true;
      if (e.key === "ArrowRight") keys.r = true;
      if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    const onUp = (e) => { if (e.key === "ArrowLeft") keys.l = false; if (e.key === "ArrowRight") keys.r = false; };

    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    start();
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 12. METEOR DODGE (window mouse · 4-side incoming · pause · blur restart)
  // =========================================================================
  function mountMeteor(host) {
    const best0 = store.get("meteor-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>time: <strong id="mtSc" class="c-teal tabular">0.0s</strong></span>
          <span>best: <strong id="mtBest" class="sp-indigo tabular">${best0.toFixed(1)}s</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="mtCanvas" width="540" height="360" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="mtOv" hidden></div>
      </div>`;

    const c = $("#mtCanvas", host), ctx = c.getContext("2d");
    const ov = $("#mtOv", host), scEl = $("#mtSc", host), bestEl = $("#mtBest", host);
    let run = false, px = 270, py = 180, meteors = [], elapsed = 0, best = best0, sp = 0, raf = null;

    function start() {
      cancelAnimationFrame(raf);
      run = true; meteors = []; elapsed = 0; sp = 0;
      scEl.textContent = "0.0s"; hideOverlay(ov);
      raf = requestAnimationFrame(tick);
    }

    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }

      elapsed += 1 / 60;
      sp++;
      if (sp >= Math.max(12, 32 - Math.floor(elapsed * 0.75))) {
        sp = 0;
        const side = Math.floor(Math.random() * 4);
        const x = side === 0 ? -16 : side === 1 ? c.width + 16 : Math.random() * c.width;
        const y = side === 2 ? -16 : side === 3 ? c.height + 16 : Math.random() * c.height;
        const ang = Math.atan2(py - y, px - x) + (Math.random() - 0.5) * 0.34;
        const spd = 2.5 + Math.random() * 1.5 + Math.min(3.8, elapsed * 0.08);
        meteors.push({
          x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: 8 + Math.random() * 8,
          col: Math.random() < 0.5 ? "#ff7b72" : "#818cf8"
        });
      }

      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]; m.x += m.vx; m.y += m.vy;
        ctx.save(); ctx.fillStyle = m.col; ctx.shadowColor = m.col; ctx.shadowBlur = 11;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        if (Math.hypot(m.x - px, m.y - py) < m.r + 7) {
          run = false;
          showGameOver(ov, "Hit!", `survived: ${elapsed.toFixed(1)}s`, start);
          return;
        }
        if (m.x < -40 || m.x > c.width + 40 || m.y < -40 || m.y > c.height + 40) meteors.splice(i, 1);
      }

      ctx.save(); ctx.fillStyle = "#5eead4"; ctx.shadowColor = "#5eead4"; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();

      scEl.textContent = `${elapsed.toFixed(1)}s`;
      if (elapsed > best) {
        best = elapsed;
        bestEl.textContent = `${best.toFixed(1)}s`;
        store.set("meteor-best", Math.round(best * 10) / 10);
      }
      raf = requestAnimationFrame(tick);
    }

    const onMove = (e) => {
      const r = c.getBoundingClientRect();
      if (!r.width || !r.height) return;
      px = Math.max(12, Math.min(c.width - 12, (e.clientX - r.left) * (c.width / r.width)));
      py = Math.max(12, Math.min(c.height - 12, (e.clientY - r.top) * (c.height / r.height)));
    };
    const onKey = (e) => { if (e.key === "Enter" && !run) { e.preventDefault(); start(); } };

    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onKey);
    start();
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onKey);
    });
  }

  // =========================================================================
  // 13. PACKET RUNNER (Dino Jump · click/Space/↑ · pause · blur restart)
  // =========================================================================
  function mountRunner(host) {
    const best0 = store.get("runner-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>score: <strong id="rnSc" class="c-teal tabular">0</strong></span>
          <span>best: <strong id="rnBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="rnCanvas" width="540" height="360" class="sp-canvas sp-crosshair"></canvas>
        <div class="sp-overlay" id="rnOv" hidden></div>
      </div>`;

    const c = $("#rnCanvas", host), ctx = c.getContext("2d");
    const ov = $("#rnOv", host), scEl = $("#rnSc", host), bestEl = $("#rnBest", host);
    const groundY = 278;
    let run = false, ry = groundY, rvy = 0, obs = [], score = 0, best = best0, sp = 0, raf = null;

    function start() {
      cancelAnimationFrame(raf);
      run = true; ry = groundY; rvy = 0; obs = []; score = 0; sp = 0;
      scEl.textContent = "0"; hideOverlay(ov);
      raf = requestAnimationFrame(tick);
    }

    function jump() {
      if (!run || isPaused) return;
      if (ry >= groundY - 2) rvy = -12.2;
    }

    function tick() {
      if (!run) return;
      if (isPaused) { raf = requestAnimationFrame(tick); return; }

      const spd = 4.9 + Math.min(5.2, score / 180);
      rvy += 0.64;
      ry = Math.min(groundY, ry + rvy);
      score += spd * 0.14;
      sp++;

      if (sp >= Math.max(40, 76 - Math.floor(score / 25))) {
        sp = 0;
        const h = 26 + Math.random() * 28;
        obs.push({ x: c.width + 20, w: 18 + Math.random() * 14, h });
      }

      ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = "#30363d"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, groundY + 15); ctx.lineTo(c.width, groundY + 15); ctx.stroke();

      // Player cube
      ctx.save(); ctx.fillStyle = "#5eead4"; ctx.shadowColor = "#5eead4"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.roundRect(82, ry - 15, 30, 30, 7); ctx.fill(); ctx.restore();

      for (let i = obs.length - 1; i >= 0; i--) {
        const o = obs[i]; o.x -= spd;
        ctx.save(); ctx.fillStyle = "#818cf8"; ctx.shadowColor = "#818cf8"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.roundRect(o.x, groundY + 15 - o.h, o.w, o.h, 4); ctx.fill(); ctx.restore();
        if (108 > o.x && 86 < o.x + o.w && ry + 13 > groundY + 15 - o.h) {
          run = false;
          const s = Math.floor(score);
          showGameOver(ov, "Crashed!", `score: ${s}`, start);
          return;
        }
        if (o.x < -40) obs.splice(i, 1);
      }

      const s = Math.floor(score);
      scEl.textContent = String(s);
      if (s > best) { best = s; bestEl.textContent = String(best); store.set("runner-best", best); }
      raf = requestAnimationFrame(tick);
    }

    const onKey = (e) => {
      if (isPaused) return;
      if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); jump(); }
      else if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    c.addEventListener("pointerdown", jump);
    document.addEventListener("keydown", onKey);
    start();
    setCleanup(() => { run = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // ACTIVITY REGISTRY (13 instant activities) + SHUFFLE-BAG + `i` INFO POPOVER
  // =========================================================================
  const activities = [
    { id: "breakout", label: "breakout", info: "Move mouse (or ← / →) to bounce the ball and smash 500, 404, CORS & BUG bricks.", mount: mountBreakout },
    { id: "catch", label: "token_catch", info: "Move mouse (or ← / →) to catch glowing teal tokens and dodge red bug diamonds.", mount: mountCatch },
    { id: "defense", label: "bug_defense", info: "Move mouse (or ← / →). Your ship auto-fires teal pulses at falling red bugs.", mount: mountDefense },
    { id: "snake", label: "snake.py", info: "Use Arrow keys / WASD (or buttons). Walls wrap around! Grab big golden orbs for +5.", mount: mountSnake },
    { id: "typing", label: "typing_test", info: "Type the lowercase letters as fast as you can — live speed updates in real time.", mount: mountTyping },
    { id: "reaction", label: "reaction_ms", info: "Wait until the box flashes teal, then click as fast as possible!", mount: mountReaction },
    { id: "smile", label: "say_hi", info: "Enter your name and press Continue.", mount: mountSmile },
    { id: "aim", label: "aim_trainer", info: "Click each breathing bubble before its ring runs out. More appear as you score!", mount: mountAimTrainer },
    { id: "pong", label: "pong.py", info: "Move mouse (or ↑ / ↓) to outplay the indigo AI bot and build a win streak.", mount: mountPong },
    { id: "stack", label: "stack.py", info: "Click or press Space to drop the sliding bar on top. Any overhang gets sliced off!", mount: mountStack },
    { id: "drift", label: "drift.py", info: "Move mouse (or ← / →) to dodge oncoming neon traffic as speed climbs!", mount: mountDrift },
    { id: "meteor", label: "meteor.py", info: "Move your cursor anywhere to dodge incoming neon meteors from all 4 sides!", mount: mountMeteor },
    { id: "runner", label: "runner.py", info: "Click or press Space / ↑ to jump over glowing firewall spikes!", mount: mountRunner }
  ];

  let bag = [];
  let currentAct = null;

  function nextActivity() {
    if (!bag.length) {
      bag = shuffle(activities.filter((a) => !currentAct || a.id !== currentAct.id));
    }
    return bag.pop();
  }

  function setInfoOpen(open) {
    const pop = $("#surpriseInfoPop");
    const btn = $("#surpriseInfo");
    isPaused = open;
    if (pop) pop.hidden = !open;
    if (btn) btn.setAttribute("aria-expanded", String(open));
    if (pauseHook) pauseHook(open);
  }

  function hideInfo() {
    setInfoOpen(false);
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let swapTimer = null;
  let closeTimer = null;

  function mountActivity(act) {
    const host = $("#surpriseBody");
    const pathEl = $("#surprisePath");
    const infoText = $("#surpriseInfoText");
    if (!host) return;
    runCleanup();
    hideInfo();
    currentAct = act;
    pathEl.textContent = act.label;
    if (infoText) infoText.textContent = act.info;
    act.mount(host);
  }

  let anotherHintTimer = null;
  const ANOTHER_IDLE_MS = 5000;
  const ANOTHER_BURST_MS = 2000;

  function stopAnotherHint() {
    clearTimeout(anotherHintTimer);
    anotherHintTimer = null;
    $("#surpriseAnother")?.classList.remove("is-hinting");
  }

  function scheduleAnotherHint() {
    stopAnotherHint();
    if (reducedMotion) return;
    anotherHintTimer = setTimeout(playAnotherHint, ANOTHER_IDLE_MS);
  }

  function playAnotherHint() {
    const backdrop = $("#surpriseBackdrop");
    const btn = $("#surpriseAnother");
    if (!backdrop || backdrop.hidden || !btn) return;
    if (document.hidden) {
      anotherHintTimer = setTimeout(playAnotherHint, ANOTHER_IDLE_MS);
      return;
    }
    btn.classList.remove("is-hinting");
    void btn.offsetWidth;
    btn.classList.add("is-hinting");
    anotherHintTimer = setTimeout(() => {
      btn.classList.remove("is-hinting");
      if (!backdrop.hidden) {
        anotherHintTimer = setTimeout(playAnotherHint, ANOTHER_IDLE_MS);
      }
    }, ANOTHER_BURST_MS);
  }

  function openSurprise(specificId = null) {
    const backdrop = $("#surpriseBackdrop");
    const host = $("#surpriseBody");
    if (!backdrop || !host) return;

    clearTimeout(closeTimer);
    clearTimeout(swapTimer);
    backdrop.classList.remove("is-closing");
    scheduleAnotherHint();

    const act = specificId
      ? activities.find((a) => a.id === specificId) || nextActivity()
      : nextActivity();

    const wasOpen = !backdrop.hidden;
    if (wasOpen && !reducedMotion) {
      // Smooth cross-blur swap while keeping the modal frame rock-steady
      host.classList.add("is-swapping");
      swapTimer = setTimeout(() => {
        mountActivity(act);
        requestAnimationFrame(() => host.classList.remove("is-swapping"));
      }, 150);
      return;
    }

    host.classList.remove("is-swapping");
    backdrop.hidden = false;
    void backdrop.offsetWidth;
    backdrop.classList.add("is-open");
    mountActivity(act);
  }

  function closeSurprise() {
    const backdrop = $("#surpriseBackdrop");
    if (!backdrop || backdrop.hidden) return;
    clearTimeout(swapTimer);
    clearTimeout(closeTimer);
    stopAnotherHint();
    runCleanup();
    hideInfo();
    if (reducedMotion) {
      backdrop.classList.remove("is-open", "is-closing");
      backdrop.hidden = true;
      return;
    }
    backdrop.classList.remove("is-open");
    backdrop.classList.add("is-closing");
    closeTimer = setTimeout(() => {
      backdrop.classList.remove("is-closing");
      backdrop.hidden = true;
    }, 185);
  }

  window.openSurprise = openSurprise;

  $("#surpriseInfo")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const pop = $("#surpriseInfoPop");
    if (!pop) return;
    setInfoOpen(pop.hidden);
  });
  $("#surpriseInfoPop")?.addEventListener("click", () => setInfoOpen(false));
  $("#surpriseInfoClose")?.addEventListener("click", (e) => {
    e.stopPropagation();
    setInfoOpen(false);
  });

  $("#openSurprise")?.addEventListener("click", () => openSurprise());
  $("#openSurpriseHero")?.addEventListener("click", () => openSurprise());
  $("#openSurpriseFab")?.addEventListener("click", () => openSurprise());
  $("#openSurpriseMobile")?.addEventListener("click", () => {
    const menuToggle = $("#menuToggle");
    const mobileNav = $("#mobileNav");
    if (menuToggle && mobileNav) {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    }
    openSurprise();
  });
  $("#surpriseAnother")?.addEventListener("click", () => openSurprise());
  $("#surpriseClose")?.addEventListener("click", closeSurprise);
  $("#surpriseBackdrop")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeSurprise();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSurprise();
  });
})();
