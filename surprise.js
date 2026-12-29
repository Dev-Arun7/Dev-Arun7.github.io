/* ============================================================
   Arun Balakrishnan — Surprise ✦ Box (11 Randomized Activities)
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

  // Shared active cleanup callback so switching/closing stops all timers/RAFs/listeners
  let cleanupFn = null;
  function setCleanup(fn) { cleanupFn = fn; }
  function runCleanup() {
    if (cleanupFn) {
      try { cleanupFn(); } catch {}
      cleanupFn = null;
    }
  }

  // =========================================================================
  // 1. FIREWALL BREAKOUT (window-wide mouse tracking)
  // =========================================================================
  function mountBreakout(host) {
    const best0 = store.get("breakout-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>cleared: <strong id="brkSc" class="c-teal">0</strong></span>
          <span>lives: <strong id="brkLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="brkBest" class="sp-indigo">${best0}</strong></span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="brkStart">Start</button>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="brkCanvas" width="540" height="360" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="brkOv">
          <div class="sp-ov-title mono c-teal">Firewall Breakout</div>
          <div class="sp-ov-sub">Move mouse anywhere (or ← / →) to smash 500, 404, CORS &amp; BUG bricks.</div>
          <div class="sp-ov-hint mono">click here or press Enter to start</div>
        </div>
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

    function drawStatic() {
      ctx.fillStyle = "#0d1117";
      ctx.fillRect(0, 0, c.width, c.height);
      makeBricks();
      for (const b of bricks) {
        ctx.fillStyle = "#161b22"; ctx.strokeStyle = b.color; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.color; ctx.font = "11px monospace"; ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 14);
      }
      const g = ctx.createLinearGradient(padX, 0, padX + padW, 0);
      g.addColorStop(0, "#5eead4"); g.addColorStop(1, "#818cf8");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(padX, c.height - 26, padW, 10, 5); ctx.fill();
    }

    function start() {
      cancelAnimationFrame(raf);
      run = true; score = 0; lives = 3; padX = (c.width - padW) / 2;
      ball = { x: c.width / 2, y: c.height - 52, vx: 3.3 * (Math.random() < 0.5 ? 1 : -1), vy: -3.9, r: 6.5 };
      makeBricks();
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; ov.style.display = "none";
      raf = requestAnimationFrame(tick);
    }

    function tick() {
      if (!run) return;
      if (keys.l) padX = Math.max(0, padX - 7.5);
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
          run = false; ov.style.display = "flex";
          ov.innerHTML = `<div class="sp-ov-title mono sp-red">Game Over</div><div class="sp-ov-sub mono">cleared: ${score} · click Start to replay</div>`;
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

    // Track cursor across the entire window so paddle never freezes outside canvas!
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
    $("#brkStart", host).addEventListener("click", start);
    ov.addEventListener("click", () => { if (!run) start(); });
    c.addEventListener("click", () => { if (!run) start(); });
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    drawStatic();
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 2. TOKEN CATCH / DODGE BUGS (window-wide mouse tracking)
  // =========================================================================
  function mountCatch(host) {
    const best0 = store.get("catch-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>tokens: <strong id="ctSc" class="c-teal">0</strong></span>
          <span>lives: <strong id="ctLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="ctBest" class="sp-indigo">${best0}</strong></span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="ctStart">Start</button>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="ctCanvas" width="540" height="360" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="ctOv">
          <div class="sp-ov-title mono c-teal">Token Catch / Dodge Bugs</div>
          <div class="sp-ov-sub">Catch glowing teal tokens, dodge red bug diamonds.</div>
          <div class="sp-ov-hint mono">click here or press Enter to start</div>
        </div>
      </div>`;

    const c = $("#ctCanvas", host), ctx = c.getContext("2d");
    const ov = $("#ctOv", host), scEl = $("#ctSc", host), lvEl = $("#ctLv", host), bestEl = $("#ctBest", host);
    let run = false, padX = 228, padW = 84, items = [], score = 0, lives = 3, best = best0, sp = 0, raf = null;
    const keys = { l: false, r: false };

    function start() {
      cancelAnimationFrame(raf);
      run = true; padX = (c.width - padW) / 2; items = []; score = 0; lives = 3; sp = 0;
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; ov.style.display = "none";
      raf = requestAnimationFrame(tick);
    }
    function tick() {
      if (!run) return;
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
              run = false; ov.style.display = "flex";
              ov.innerHTML = `<div class="sp-ov-title mono sp-red">Caught a bug!</div><div class="sp-ov-sub mono">tokens: ${score} · click Start to replay</div>`;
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
    $("#ctStart", host).addEventListener("click", start);
    ov.addEventListener("click", () => { if (!run) start(); });
    c.addEventListener("click", () => { if (!run) start(); });
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 3. BUG DEFENSE (window-wide mouse tracking)
  // =========================================================================
  function mountDefense(host) {
    const best0 = store.get("defense-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>fixed: <strong id="dfSc" class="c-teal">0</strong></span>
          <span>lives: <strong id="dfLv" class="sp-red">♥♥♥</strong></span>
          <span>best: <strong id="dfBest" class="sp-indigo">${best0}</strong></span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="dfStart">Start</button>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="dfCanvas" width="540" height="360" class="sp-canvas sp-crosshair"></canvas>
        <div class="sp-overlay" id="dfOv">
          <div class="sp-ov-title mono c-teal">Bug Defense</div>
          <div class="sp-ov-sub">Move mouse anywhere (or ← / →). Auto-fires teal pulses at falling bugs!</div>
          <div class="sp-ov-hint mono">click here or press Enter to start</div>
        </div>
      </div>`;

    const c = $("#dfCanvas", host), ctx = c.getContext("2d");
    const ov = $("#dfOv", host), scEl = $("#dfSc", host), lvEl = $("#dfLv", host), bestEl = $("#dfBest", host);
    let run = false, ship = 270, bullets = [], bugs = [], score = 0, lives = 3, best = best0, fr = 0, raf = null;
    const keys = { l: false, r: false };

    function start() {
      cancelAnimationFrame(raf);
      run = true; ship = c.width / 2; bullets = []; bugs = []; score = 0; lives = 3; fr = 0;
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; ov.style.display = "none";
      raf = requestAnimationFrame(tick);
    }
    function tick() {
      if (!run) return;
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
            run = false; ov.style.display = "flex";
            ov.innerHTML = `<div class="sp-ov-title mono sp-red">Server Breached</div><div class="sp-ov-sub mono">bugs fixed: ${score} · click Start to replay</div>`;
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
    $("#dfStart", host).addEventListener("click", start);
    ov.addEventListener("click", () => { if (!run) start(); });
    c.addEventListener("click", () => { if (!run) start(); });
    window.addEventListener("pointermove", onMove);
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
    setCleanup(() => {
      run = false; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    });
  }

  // =========================================================================
  // 4. TERMINAL SNAKE (wall wrap + random big bonus orb + ramping speed!)
  // =========================================================================
  function mountSnake(host) {
    const best0 = store.get("snake-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <div class="sp-stats">
          <span>score: <strong id="snSc" class="c-teal tabular">0</strong></span>
          <span>best: <strong id="snBest" class="sp-indigo tabular">${best0}</strong></span>
        </div>
        <button type="button" class="btn btn-sm btn-secondary" id="snStart">Start</button>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="snCanvas" width="320" height="320" class="sp-canvas"></canvas>
        <div class="sp-overlay" id="snOv">
          <div class="sp-ov-title mono c-teal">Terminal Snake</div>
          <div class="sp-ov-sub">Walls wrap around! Grab small orbs (+1) &amp; big golden bonus orbs (+5). Only hitting yourself ends the run.</div>
          <div class="sp-ov-hint mono">click here or press Enter to start</div>
        </div>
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
    let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 }, food = null, bonus = null;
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
        ctx.fillStyle = "#fbbf24";
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(bonus.x * CELL + CELL / 2, bonus.y * CELL + CELL / 2, CELL * 0.44 * pulse, 0, Math.PI * 2);
        ctx.fill();
        // Faint countdown ring
        const frac = Math.max(0, (bonus.expiresAt - performance.now()) / bonus.ttl);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.6;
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
      // Smoothly ramp speed up over time / score (135ms → 62ms)
      const delay = Math.max(62, 135 - Math.floor(score * 2.2));
      stepTimer = setTimeout(step, delay);
    }

    function step() {
      if (!run) return;
      dir = nextDir;
      // Wrap cleanly through all 4 walls!
      const hx = (snake[0].x + dir.x + GRID) % GRID;
      const hy = (snake[0].y + dir.y + GRID) % GRID;
      const h = { x: hx, y: hy };

      // Game over ONLY when hitting its own body
      if (snake.some((s) => s.x === h.x && s.y === h.y)) {
        run = false; clearTimeout(stepTimer); ov.style.display = "flex";
        ov.innerHTML = `<div class="sp-ov-title mono sp-red">Bit your own tail!</div><div class="sp-ov-sub mono">score: ${score} · click Start to replay</div>`;
        return;
      }

      if (bonus && performance.now() >= bonus.expiresAt) bonus = null;

      snake.unshift(h);
      let grew = false;
      if (food && h.x === food.x && h.y === food.y) {
        score += 1; eatenCount++; grew = true;
        food = randomFreeCell();
        // Spawn a big golden bonus bubble randomly (or every few regular eats)
        if (!bonus && (eatenCount % 4 === 0 || Math.random() < 0.25)) {
          const bPos = randomFreeCell();
          bonus = { ...bPos, ttl: 5500, expiresAt: performance.now() + 5500 };
        }
      } else if (bonus && h.x === bonus.x && h.y === bonus.y) {
        score += 5; grew = true;
        bonus = null;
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
      scEl.textContent = "0"; ov.style.display = "none";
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
    $("#snStart", host).addEventListener("click", start);
    ov.addEventListener("click", () => { if (!run) start(); });
    c.addEventListener("click", () => { if (!run) start(); });
    host.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => setDir(b.dataset.dir)));
    document.addEventListener("keydown", onKey);
    draw();
    setCleanup(() => { run = false; clearTimeout(stepTimer); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // 5. TYPING TEST (lowercase only + live speed & best ONLY at top)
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
      <div class="sp-centered-stack" id="tyArea">
        <div id="tyPrompt" class="sp-type-prompt mono" title="Click here and start typing"></div>
        <textarea id="tyInput" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off"
          placeholder="click anywhere above or here and start typing"
          class="sp-type-input mono"></textarea>
        <div id="tyStatus" class="sp-note mono">lowercase letters only · live speed updates as you type</div>
      </div>`;

    const areaEl = $("#tyArea", host), promptEl = $("#tyPrompt", host), inputEl = $("#tyInput", host);
    const wpmEl = $("#tyWpm", host), bestEl = $("#tyBest", host), statusEl = $("#tyStatus", host);
    let startAt = null, done = false, liveInt = null, best = best0;

    function focusInput() {
      if (!done) inputEl.focus();
    }

    function renderPrompt(val) {
      const target = phrases[idx];
      promptEl.innerHTML = [...target].map((ch, i) => {
        if (i < val.length) return `<span class="${val[i] === ch ? "sp-ch-ok" : "sp-ch-bad"}">${ch}</span>`;
        if (i === val.length) return `<span class="sp-ch-cur">${ch}</span>`;
        return `<span class="sp-ch-dim">${ch}</span>`;
      }).join("");
    }

    function updateSpeed() {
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
      statusEl.textContent = "lowercase letters only · live speed updates as you type";
      renderPrompt("");
      setTimeout(focusInput, 30);
    }

    // Clicking anywhere on the prompt/area focuses the typing input so Space never scrolls the page!
    areaEl.addEventListener("click", focusInput);
    promptEl.addEventListener("click", focusInput);

    // If user starts typing while focus is anywhere inside the modal, route keys cleanly to inputEl
    const onGlobalKey = (e) => {
      if (done || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement === inputEl) return;
      if (e.key === " " || /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        focusInput();
        const ch = e.key.toLowerCase();
        inputEl.value += ch;
        inputEl.dispatchEvent(new Event("input"));
      }
    };
    document.addEventListener("keydown", onGlobalKey);

    inputEl.addEventListener("input", () => {
      if (done) return;
      const cleaned = inputEl.value.toLowerCase().replace(/[^a-z ]/g, "");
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
        statusEl.innerHTML = `<span class="c-teal">done! ${wpm} wpm</span>`;
      }
    });

    $("#tyNext", host).addEventListener("click", () => reset(true));
    reset(false);
    setCleanup(() => {
      clearInterval(liveInt);
      document.removeEventListener("keydown", onGlobalKey);
    });
  }

  // =========================================================================
  // 6. REACTION SPEED TEST
  // =========================================================================
  function mountReaction(host) {
    const best0 = store.get("reaction-best", 0);
    host.innerHTML = `
      <div class="sp-hud mono">
        <span>best: <strong id="rxBest" class="sp-indigo tabular">${best0 ? `${best0} ms` : "—"}</strong></span>
        <span class="c-muted">click box to test reflexes</span>
      </div>
      <button type="button" id="rxBox" class="sp-reaction-box sp-fill">
        <span id="rxTitle" class="mono sp-rx-title c-teal">Reaction Speed Test</span>
        <span id="rxSub" class="sp-ov-sub">Click here, wait for the teal flash, then click fast!</span>
      </button>`;

    const box = $("#rxBox", host), tEl = $("#rxTitle", host), sEl = $("#rxSub", host), bEl = $("#rxBest", host);
    let state = "idle", timer = null, goAt = 0, best = best0;

    box.addEventListener("click", () => {
      if (state === "idle" || state === "done") {
        state = "wait";
        box.className = "sp-reaction-box sp-fill wait";
        tEl.textContent = "Wait for teal…";
        tEl.className = "mono sp-rx-title sp-indigo";
        sEl.textContent = "Hold steady — don't click early!";
        timer = setTimeout(() => {
          state = "go"; goAt = performance.now();
          box.className = "sp-reaction-box sp-fill go";
          tEl.textContent = "CLICK NOW!";
          tEl.className = "mono sp-rx-title c-teal";
          sEl.textContent = "";
        }, 1100 + Math.random() * 2300);
      } else if (state === "wait") {
        clearTimeout(timer); state = "done";
        box.className = "sp-reaction-box sp-fill bad";
        tEl.textContent = "Too soon!";
        tEl.className = "mono sp-rx-title sp-red";
        sEl.textContent = "Click to try again.";
      } else if (state === "go") {
        const ms = Math.round(performance.now() - goAt);
        state = "done";
        if (!best || ms < best) { best = ms; bEl.textContent = `${ms} ms`; store.set("reaction-best", ms); }
        const rank = ms < 190 ? "Redis Cache" : ms < 260 ? "FastAPI" : ms < 350 ? "Django ORM" : "Cold Start";
        box.className = "sp-reaction-box sp-fill";
        tEl.textContent = `${ms} ms`;
        tEl.className = "mono sp-rx-title c-teal";
        sEl.textContent = `Rank: ${rank} · Click to go again`;
      }
    });

    setCleanup(() => clearTimeout(timer));
  }

  // =========================================================================
  // 7. BLUSH PROGRESS BAR (replaces Memory Match — fake loading -> sweet blush!)
  // =========================================================================
  function mountBlushLoader(host) {
    const pool = window.PORTFOLIO_DATA?.thinkingWords || ["Percolating", "Calculating", "Ruminating", "Synthesizing", "Deciphering", "Pondering"];
    const thinkSample = () => pool[Math.floor(Math.random() * pool.length)];

    function buildSteps() {
      return [
        "Hold on… running a quick scan…",
        `${thinkSample()}…`,
        "Scanning screen brightness…",
        `${thinkSample()}…`,
        "Wait… something unexpected showed up…",
        `${thinkSample()}…`,
        "Double-checking those readings…",
        `${thinkSample()}…`,
        "Okay… don't look away yet…",
        "Finalizing result…"
      ];
    }

    const endings = [
      { emoji: "😳", title: "Warning: dangerously adorable person detected.", sub: "Seriously — how do you make staring at code look this good?" },
      { emoji: "🥰", title: "100% verified: you just made this site brighter.", sub: "Go ahead, it's okay to smile a little right now." },
      { emoji: "🤭", title: "Diagnostics complete: butterflies detected.", sub: "No bugs found — just you looking effortlessly awesome today." },
      { emoji: "😊", title: "Plot twist: you're the best part of this visit.", sub: "Thanks for stopping by. Hope your whole day feels this warm!" }
    ];
    let endIdx = Math.floor(Math.random() * endings.length);
    let pct = 0, timer = null, run = true, steps = buildSteps();

    host.innerHTML = `
      <div class="sp-hud mono">
        <span class="c-teal">system_check.py</span>
        <button type="button" class="btn btn-sm btn-secondary" id="blReplay">Run again</button>
      </div>
      <div class="sp-blush-stage sp-fill" id="blStage">
        <div class="sp-blush-emoji" id="blEmoji">🧐</div>
        <div class="sp-blush-status mono" id="blStatus">${steps[0]}</div>
        <div class="sp-progress-wrap">
          <div class="sp-progress-bar" id="blBar"></div>
        </div>
        <div class="sp-blush-pct mono c-teal tabular" id="blPct">0%</div>
        <div class="sp-blush-sub" id="blSub"></div>
      </div>`;

    const emojiEl = $("#blEmoji", host), statusEl = $("#blStatus", host), barEl = $("#blBar", host), pctEl = $("#blPct", host), subEl = $("#blSub", host), stageEl = $("#blStage", host);

    function start() {
      clearTimeout(timer);
      steps = buildSteps();
      pct = 0;
      stageEl.classList.remove("is-blush");
      emojiEl.textContent = "🧐";
      emojiEl.className = "sp-blush-emoji is-bounce";
      statusEl.textContent = steps[0];
      subEl.textContent = "";
      barEl.style.width = "0%";
      pctEl.textContent = "0%";
      pctEl.style.display = "block";

      let lastStepIdx = 0;
      const tick = () => {
        if (!run) return;
        // Slow, suspenseful pacing (~11-13s total, extra dramatic near 85-99%)
        const inc = pct > 90 ? 0.8 + Math.random() * 1.1 : pct > 75 ? 1.2 + Math.random() * 1.6 : 1.5 + Math.random() * 2.0;
        pct = Math.min(100, pct + inc);
        const rounded = Math.round(pct);
        barEl.style.width = `${rounded}%`;
        pctEl.textContent = `${rounded}%`;
        const si = Math.min(steps.length - 1, Math.floor((rounded / 100) * steps.length));
        if (si !== lastStepIdx && pct < 100) {
          lastStepIdx = si;
          statusEl.textContent = steps[si];
        }
        if (pct < 100) {
          const delay = pct > 92 ? 320 : pct > 78 ? 250 : 190;
          timer = setTimeout(tick, delay);
        } else {
          // Tiny dramatic beat at 100% before revealing the blush message!
          statusEl.textContent = "Done. Ready?";
          timer = setTimeout(() => {
            if (!run) return;
            const end = endings[endIdx++ % endings.length];
            stageEl.classList.add("is-blush");
            emojiEl.textContent = end.emoji;
            emojiEl.className = "sp-blush-emoji is-wiggle";
            statusEl.textContent = end.title;
            subEl.textContent = end.sub;
            pctEl.style.display = "none";
          }, 650);
        }
      };
      timer = setTimeout(tick, 320);
    }

    $("#blReplay", host).addEventListener("click", start);
    start();
    setCleanup(() => { run = false; clearTimeout(timer); });
  }

  // =========================================================================
  // 8. PYTHON QUIZ ("Guess the Output" + AI/Dev Trivia)
  // =========================================================================
  function mountQuiz(host) {
    const questions = [
      { tag: "Python · Output", code: `print(bool("False"))`, opts: ["True", "False", "Error", "None"], ans: 0, note: "Any non-empty string in Python is truthy!" },
      { tag: "Python · Output", code: `print(0.1 + 0.2 == 0.3)`, opts: ["True", "False", "0.3", "TypeError"], ans: 1, note: "IEEE 754 floating-point gives 0.30000000000000004." },
      { tag: "Python · Output", code: `a = [1, 2]\nprint(a * 2)`, opts: ["[2, 4]", "[1, 2, 1, 2]", "Error", "[[1,2],[1,2]]"], ans: 1, note: "Multiplying a list repeats its elements." },
      { tag: "Python · Output", code: `print("python"[::-1])`, opts: ["python", "nohtyp", "p", "Error"], ans: 1, note: "A slice step of -1 reverses the string." },
      { tag: "Python · Output", code: `print(len({1, 1, 2, 3, 3}))`, opts: ["5", "3", "2", "Error"], ans: 1, note: "Sets automatically drop duplicate values." },
      { tag: "Python · Output", code: `print(type(1 / 2).__name__)`, opts: ["int", "float", "double", "num"], ans: 1, note: "Single slash / always returns a float in Python 3." },
      { tag: "HTTP · Trivia", code: `Status code: 429`, opts: ["Not Found", "Too Many Requests", "Unauthorized", "Server Error"], ans: 1, note: "You just hit an API rate limit." },
      { tag: "AI · Trivia", code: `What does RAG stand for?`, opts: ["Random AI Gen", "Retrieval-Augmented Generation", "Rapid Agent Graph", "Realtime API Gateway"], ans: 1, note: "Grounds LLM answers using retrieved external knowledge." }
    ];
    let qList = shuffle(questions), qi = 0;

    host.innerHTML = `
      <div class="sp-hud mono">
        <span id="qzTag" class="c-teal"></span>
        <button type="button" class="btn btn-sm btn-secondary" id="qzNext">Next question</button>
      </div>
      <div class="sp-centered-stack">
        <pre id="qzCode" class="sp-quiz-code mono"></pre>
        <div id="qzOpts" class="sp-quiz-opts"></div>
        <div id="qzFeed" class="sp-note mono"></div>
      </div>`;

    function render() {
      const q = qList[qi % qList.length];
      $("#qzTag", host).textContent = q.tag;
      $("#qzCode", host).textContent = q.code;
      $("#qzFeed", host).textContent = "";
      const opts = $("#qzOpts", host);
      opts.innerHTML = "";
      q.opts.forEach((label, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "sp-quiz-opt mono"; b.textContent = label;
        b.addEventListener("click", () => {
          opts.querySelectorAll("button").forEach((x, j) => {
            x.disabled = true;
            if (j === q.ans) x.classList.add("correct");
            else if (j === i) x.classList.add("wrong");
          });
          $("#qzFeed", host).innerHTML = `<span class="${i === q.ans ? "c-teal" : "sp-red"}">${i === q.ans ? "Spot on!" : "Not quite!"}</span> ${q.note}`;
        });
        opts.appendChild(b);
      });
    }
    $("#qzNext", host).addEventListener("click", () => { qi++; render(); });
    render();
    setCleanup(null);
  }

  // =========================================================================
  // 9. CHEERFUL ANIMATED SMILEY + BLUSH GREETING (always animated emojis!)
  // =========================================================================
  function mountSmile(host) {
    const emojis = ["😊", "🥰", "😄", "🤩", "🥹", "🤗", "✨", "😄"];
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

    // Keep smiley always alive & cycling gently before submit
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
  // 10. VIBE SLOT (new radial pulse spotlight spinner · ~4.8s smooth decel!)
  // =========================================================================
  function mountSlot(host) {
    const words = (window.PORTFOLIO_DATA?.thinkingWords || ["Caramelizing", "Brewing", "Booping", "Architecting", "Vibing"]).slice();
    const vibes = [
      "Slow, golden, and totally worth the wait.",
      "Tiny steady steps add up faster than you think.",
      "Good energy detected — keep experimenting.",
      "Zero rush, maximum curiosity.",
      "Something clever is quietly clicking into place.",
      "Clean logic, calm mind, smooth shipping.",
      "Take a breath — you're figuring it out nicely."
    ];

    host.innerHTML = `
      <div class="sp-hud mono">
        <span class="c-teal">vibe_spinner</span>
        <span class="c-muted">${words.length} words loaded</span>
      </div>
      <div class="sp-vibe-stage sp-fill" id="vbStage">
        <div class="sp-orb-wrap" id="vbOrb">
          <div class="sp-orb-ring" id="vbRing" aria-hidden="true"></div>
          <div class="sp-orb-inner">
            <div class="mono sp-slot-eyebrow" id="vbLabel">ready to spin</div>
            <div class="mono sp-orb-word" id="vbWord">✦</div>
          </div>
        </div>
        <div class="sp-slot-vibe" id="vbVibe">Press spin to roll through all ${words.length} thinking words!</div>
        <button type="button" class="btn btn-primary" id="vbBtn">Spin</button>
      </div>`;

    const orb = $("#vbOrb", host), ring = $("#vbRing", host), wordEl = $("#vbWord", host), labelEl = $("#vbLabel", host), vibeEl = $("#vbVibe", host), btn = $("#vbBtn", host);
    let spinning = false, timer = null;

    function spin() {
      if (spinning) return;
      spinning = true;
      btn.disabled = true;
      btn.textContent = "Spinning…";
      orb.classList.remove("landed");
      orb.classList.add("spinning");
      ring.classList.add("spinning");
      labelEl.textContent = "picking your vibe…";
      vibeEl.style.opacity = "0";
      wordEl.classList.add("blurring");

      // Smooth multi-stage deceleration (~4.8 seconds total!)
      const delays = [
        45, 45, 48, 50, 52, 55, 58, 62, 68, 74,
        82, 92, 104, 118, 134, 152, 174, 200, 232, 270,
        315, 370, 440, 520, 620
      ];
      let step = 0;
      let lastWord = "";

      const tick = () => {
        if (!spinning) return;
        let pick;
        do {
          pick = words[Math.floor(Math.random() * words.length)];
        } while (pick === lastWord && words.length > 1);
        lastWord = pick;
        wordEl.textContent = `${pick}…`;
        if (step > delays.length - 7) {
          wordEl.classList.remove("blurring");
        }
        step++;
        if (step < delays.length) {
          timer = setTimeout(tick, delays[step - 1]);
        } else {
          // Reveal winner with glow ring + fade-in vibe
          wordEl.classList.remove("blurring");
          orb.classList.remove("spinning");
          ring.classList.remove("spinning");
          orb.classList.add("landed");
          labelEl.textContent = "today's vibe";
          vibeEl.textContent = `"${vibes[Math.floor(Math.random() * vibes.length)]}"`;
          vibeEl.style.opacity = "1";
          btn.disabled = false;
          btn.textContent = "Spin again";
          spinning = false;
        }
      };

      timer = setTimeout(tick, 40);
    }

    btn.addEventListener("click", spin);
    // Start smoothly right on open
    timer = setTimeout(spin, 220);
    setCleanup(() => { spinning = false; clearTimeout(timer); });
  }

  // =========================================================================
  // 11. AIM / MOUSE ACCURACY TRAINER (stationary breathing bubbles, ramps up!)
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
        <button type="button" class="btn btn-sm btn-secondary" id="amStart">Start</button>
      </div>
      <div class="sp-stage sp-fill">
        <canvas id="amCanvas" width="540" height="360" class="sp-canvas sp-crosshair"></canvas>
        <div class="sp-overlay" id="amOv">
          <div class="sp-ov-title mono c-teal">Mouse Accuracy Trainer</div>
          <div class="sp-ov-sub">Click the breathing bubbles before they fade! More bubbles appear as you level up.</div>
          <div class="sp-ov-hint mono">click here or press Enter to start</div>
        </div>
      </div>`;

    const c = $("#amCanvas", host), ctx = c.getContext("2d");
    const ov = $("#amOv", host), scEl = $("#amSc", host), lvEl = $("#amLv", host), bestEl = $("#amBest", host);
    const palette = ["#5eead4", "#38bdf8", "#818cf8"];
    let run = false, targets = [], ripples = [], sparks = [], score = 0, lives = 3, best = best0, raf = null, spawnTimer = 0;

    function maxSimultaneous() {
      return Math.min(5, 1 + Math.floor(score / 6));
    }

    function targetLife() {
      return Math.max(1500, 3200 - score * 45);
    }

    function spawnTarget() {
      const baseR = Math.max(17, 29 - Math.floor(score / 10));
      let x, y, tries = 0;
      do {
        x = baseR + 18 + Math.random() * (c.width - baseR * 2 - 36);
        y = baseR + 18 + Math.random() * (c.height - baseR * 2 - 36);
        tries++;
      } while (tries < 20 && targets.some((t) => Math.hypot(t.x - x, t.y - y) < t.baseR + baseR + 14));

      const ttl = targetLife();
      targets.push({
        x, y, baseR,
        createdAt: performance.now(),
        ttl,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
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
      scEl.textContent = "0"; lvEl.textContent = "♥♥♥"; ov.style.display = "none";
      spawnTarget();
      raf = requestAnimationFrame(tick);
    }

    function tick(now) {
      if (!run) return;
      ctx.fillStyle = "#0d1117";
      ctx.fillRect(0, 0, c.width, c.height);

      // Keep spawning up to current difficulty cap
      spawnTimer++;
      const spawnInterval = Math.max(26, 60 - score * 1.2);
      if (targets.length < maxSimultaneous() && (targets.length === 0 || spawnTimer >= spawnInterval)) {
        spawnTimer = 0;
        spawnTarget();
      }

      // Draw stationary breathing bubbles with shrinking countdown ring
      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        const age = now - t.createdAt;
        const left = 1 - age / t.ttl;
        if (left <= 0) {
          targets.splice(i, 1);
          lives--; lvEl.textContent = "♥".repeat(Math.max(0, lives));
          if (lives <= 0) {
            run = false; ov.style.display = "flex";
            ov.innerHTML = `<div class="sp-ov-title mono sp-red">Missed 3 bubbles!</div><div class="sp-ov-sub mono">hits: ${score} · click Start to replay</div>`;
            return;
          }
          continue;
        }

        // Gentle stationary breathing scale
        const breathe = 1 + 0.1 * Math.sin(now * 0.008 + t.phase);
        const r = t.baseR * breathe;

        ctx.save();
        // Outer countdown ring
        ctx.strokeStyle = left < 0.3 ? "#ff7b72" : t.color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(t.x, t.y, r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
        ctx.stroke();

        // Breathing glowing orb
        const grad = ctx.createRadialGradient(t.x - r * 0.28, t.y - r * 0.28, r * 0.1, t.x, t.y, r);
        grad.addColorStop(0, "rgba(240,246,252,0.45)");
        grad.addColorStop(0.55, `${t.color}40`);
        grad.addColorStop(1, `${t.color}bb`);
        ctx.fillStyle = grad;
        ctx.shadowColor = t.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bullseye dot in center
        ctx.fillStyle = "#f0f6fc";
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Pop ripples & sparks
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.2; rp.alpha -= 0.05;
        if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = rp.alpha; ctx.strokeStyle = rp.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94; s.life -= 0.045;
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
      // Subtle miss ripple
      ripples.push({ x: mx, y: my, r: 4, maxR: 22, alpha: 0.45, color: "#ff7b72" });
    });

    const onKey = (e) => {
      if (e.key === "Enter" && !run) { e.preventDefault(); start(); }
    };
    $("#amStart", host).addEventListener("click", start);
    ov.addEventListener("click", () => { if (!run) start(); });
    document.addEventListener("keydown", onKey);
    ctx.fillStyle = "#0d1117"; ctx.fillRect(0, 0, c.width, c.height);
    setCleanup(() => { run = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); });
  }

  // =========================================================================
  // ACTIVITY REGISTRY + SHUFFLE-BAG RANDOMIZER (11 curated activities)
  // =========================================================================
  const activities = [
    { id: "breakout", label: "breakout", title: "Firewall Breakout", mount: mountBreakout },
    { id: "catch", label: "token_catch", title: "Token Catch / Dodge Bugs", mount: mountCatch },
    { id: "defense", label: "bug_defense", title: "Bug Defense", mount: mountDefense },
    { id: "snake", label: "snake.py", title: "Terminal Snake", mount: mountSnake },
    { id: "typing", label: "typing_test", title: "Typing Speed Test", mount: mountTyping },
    { id: "reaction", label: "reaction_ms", title: "Reaction Speed Test", mount: mountReaction },
    { id: "blush", label: "system_check", title: "Vibe Check", mount: mountBlushLoader },
    { id: "quiz", label: "python_quiz", title: "Python & AI Quiz", mount: mountQuiz },
    { id: "smile", label: "say_hi", title: "Say Hi", mount: mountSmile },
    { id: "slot", label: "vibe_slot", title: "Thinking-Word Spinner", mount: mountSlot },
    { id: "aim", label: "aim_trainer", title: "Mouse Accuracy Trainer", mount: mountAimTrainer }
  ];

  let bag = [];
  let currentId = null;

  function nextActivity() {
    if (!bag.length) {
      bag = shuffle(activities.filter((a) => a.id !== currentId));
    }
    return bag.pop();
  }

  function openSurprise(specificId = null) {
    const backdrop = $("#surpriseBackdrop");
    const host = $("#surpriseBody");
    const pathEl = $("#surprisePath");
    if (!backdrop || !host) return;

    runCleanup();
    const act = specificId
      ? activities.find((a) => a.id === specificId) || nextActivity()
      : nextActivity();

    currentId = act.id;
    pathEl.textContent = act.label;
    backdrop.hidden = false;
    act.mount(host);
  }

  function closeSurprise() {
    const backdrop = $("#surpriseBackdrop");
    if (!backdrop || backdrop.hidden) return;
    runCleanup();
    backdrop.hidden = true;
  }

  window.openSurprise = openSurprise;

  $("#openSurprise")?.addEventListener("click", () => openSurprise());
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
